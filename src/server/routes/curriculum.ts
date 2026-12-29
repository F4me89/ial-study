import type { FastifyInstance } from "fastify";
import { and, asc, desc, eq, inArray, ne, sql } from "drizzle-orm";
import { z } from "zod";
import type { AppContext } from "../app";
import { body, idParam, notFound, params, query, badRequest, HttpError } from "../lib/http";
import { flashcards, notes, questions, subjects, topicContent, topicProgress, topics, units, mistakes, tutorConversations } from "../db/schema";
import { getUnit, HISTORY_FORBIDDEN_COMBINATIONS, SUBJECTS } from "@shared/curriculum";
import { newId } from "../lib/ids";
import { unitSummary, recomputeUnit } from "../services/progress";
import { TopicTree } from "../services/topicTree";
import { logEvent } from "../services/events";
import { createCards, formulaCardsForTopics } from "../services/flashcards";
import { listQuestions } from "../services/questions";
import { cachedLesson, generateLesson, addLessonFlashcards } from "../ai/features";

/** Checks the unit choices against the qualification rules and returns plain warnings. */
function structureWarnings(rows: { id: string; subjectId: string; shortCode: string; kind: string; status: string; selectedOption: string | null }[]) {
  const warnings: string[] = [];
  const inc = (subjectId: string) => rows.filter((u) => u.subjectId === subjectId && u.status !== "excluded");
  const maths = inc("mathematics");
  const pure = maths.filter((u) => u.kind === "pure").length;
  const applied = maths.filter((u) => u.kind !== "pure").map((u) => u.shortCode).sort().join("+");
  if (maths.length) {
    if (pure !== 4) warnings.push(`Mathematics: the IAL needs P1, P2, P3 and P4 (${pure} selected).`);
    const allowed = ["M1+S1", "D1+M1", "M1+M2", "D1+S1", "S1+S2"];
    if (!allowed.includes(applied)) warnings.push(`Mathematics: applied units ${applied || "none"} are not one of the permitted pairs (M1+S1, M1+D1, M1+M2, S1+D1, S1+S2).`);
  }
  const fm = inc("further-mathematics");
  if (fm.length) {
    const codes = new Set(fm.map((u) => u.shortCode));
    if (!codes.has("FP1")) warnings.push("Further Mathematics: FP1 is compulsory.");
    if (!codes.has("FP2") && !codes.has("FP3")) warnings.push("Further Mathematics: FP2 or FP3 is required.");
    const unsure = fm.filter((u) => u.kind === "pure" && u.status === "optional").map((u) => u.shortCode);
    if (unsure.length) {
      warnings.push(
        `Further Mathematics: confirm whether you are taking ${unsure.join(" and ")}. The qualification is FP1, FP2 or FP3, and four more units, six in total. Units used for Mathematics cannot count again. Set each unit to Taking or Not taking.`,
      );
    }
    if (fm.length !== 6) {
      const note = fm.length === 5 ? " If your sixth unit is M3 or S3, which this app does not cover, you can ignore this." : "";
      warnings.push(`Further Mathematics: the IAL is six units (${fm.length} selected).${note}`);
    }
  }
  const chosen = new Map(rows.filter((u) => u.subjectId === "history" && u.status !== "excluded" && u.selectedOption).map((u) => [u.id, u]));
  for (const { a, b } of HISTORY_FORBIDDEN_COMBINATIONS) {
    const ua = chosen.get(a.unitId);
    const ub = chosen.get(b.unitId);
    if (ua?.selectedOption === a.option && ub?.selectedOption === b.option) {
      warnings.push(`History: ${ua.shortCode} option ${a.option} and ${ub.shortCode} option ${b.option} cannot be taken together. The specification forbids this combination.`);
    }
  }
  return warnings;
}

export function registerCurriculumRoutes(app: FastifyInstance, { db, ai }: AppContext) {
  app.get("/api/curriculum", async () => {
    const subjectRows = db.select().from(subjects).orderBy(asc(subjects.sortOrder)).all();
    const unitRows = db.select().from(units).orderBy(asc(units.sortOrder)).all();
    return {
      subjects: subjectRows.map((s) => {
        const def = SUBJECTS.find((x) => x.id === s.id);
        return {
          ...s,
          specification: def?.specification,
          specificationUrl: def?.specificationUrl,
          structure: def?.structure,
          units: unitRows
            .filter((u) => u.subjectId === s.id)
            .map((u) => {
              const d = getUnit(u.id);
              return {
                ...u,
                statusNote: d?.statusNote ?? null,
                verificationNote: d?.verificationNote ?? null,
                assessment: d?.assessment,
                options: d?.options?.map((o) => ({ code: o.code, title: o.title, verification: o.verification })) ?? [],
                progress: unitSummary(db, u.id),
              };
            }),
        };
      }),
      warnings: structureWarnings(unitRows),
    };
  });

  app.get("/api/units/:id", async (req) => {
    const { id } = params(req, idParam);
    const unit = db.select().from(units).where(eq(units.id, id)).get();
    if (!unit) throw notFound("Unit");
    const def = getUnit(id);
    const tree = TopicTree.load(db, id);
    const progress = new Map(db.select().from(topicProgress).where(eq(topicProgress.unitId, id)).all().map((p) => [p.topicId, p]));
    // A question can cover several topics. It counts once for each topic, and once for the topic above them.
    const filed = db
      .select({ topicId: questions.topicId, extra: questions.extraTopicIds })
      .from(questions)
      .where(and(eq(questions.unitId, id), eq(questions.archived, false), ne(questions.source, "madasmaths")))
      .all()
      .map((q) => [q.topicId, ...q.extra]);
    const questionsOn = (scope: Set<string>) => filed.filter((ids) => ids.some((t) => t && scope.has(t))).length;
    const cardCounts = new Map(
      db
        .select({ topicId: flashcards.topicId, n: sql<number>`count(*)` })
        .from(flashcards)
        .where(eq(flashcards.unitId, id))
        .groupBy(flashcards.topicId)
        .all()
        .map((r) => [r.topicId, r.n]),
    );
    const lessons = new Set(
      db
        .select({ topicId: topicContent.topicId })
        .from(topicContent)
        .innerJoin(topics, eq(topics.id, topicContent.topicId))
        .where(eq(topics.unitId, id))
        .all()
        .map((r) => r.topicId),
    );
    return {
      unit: { ...unit, statusNote: def?.statusNote ?? null, verificationNote: def?.verificationNote ?? null, assessment: def?.assessment, teachingNotes: def?.teachingNotes ?? [], assumes: def?.assumes ?? [] },
      summary: unitSummary(db, id),
      topics: [...tree.byId.values()].map((t) => ({
        ...t,
        inScope: tree.inScope(t.id),
        hasChildren: Boolean(tree.children.get(t.id)?.length),
        progress: progress.get(t.id) ?? null,
        questionCount: questionsOn(new Set(tree.descendants(t.id))),
        flashcardCount: [...tree.descendants(t.id)].reduce((s, d) => s + (cardCounts.get(d) ?? 0), 0),
        hasLesson: lessons.has(t.id),
      })),
    };
  });

  app.patch("/api/units/:id", async (req) => {
    const { id } = params(req, idParam);
    const unit = db.select().from(units).where(eq(units.id, id)).get();
    if (!unit) throw notFound("Unit");
    const patch = body(
      req,
      z.object({
        status: z.enum(["included", "optional", "excluded"]).optional(),
        selectedOption: z.string().max(8).nullable().optional(),
        examDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
      }),
    );
    if (patch.selectedOption) {
      const def = getUnit(id);
      if (!def?.options?.some((o) => o.code === patch.selectedOption)) throw badRequest(`${unit.shortCode} has no option ${patch.selectedOption}.`);
    }
    db.update(units).set(patch).where(eq(units.id, id)).run();
    if (patch.selectedOption !== undefined) recomputeUnit(db, id);
    return db.select().from(units).where(eq(units.id, id)).get();
  });

  // Topics the student adds (for example History key topics from their own specification copy).
  app.post("/api/units/:id/topics", async (req) => {
    const { id } = params(req, idParam);
    const unit = db.select().from(units).where(eq(units.id, id)).get();
    if (!unit) throw notFound("Unit");
    const input = body(req, z.object({ title: z.string().trim().min(2).max(200), parentId: z.string().nullable().optional(), points: z.array(z.string().max(500)).max(30).optional() }));
    let depth = 0;
    let optionCode: string | null = null;
    if (input.parentId) {
      const parent = db.select().from(topics).where(eq(topics.id, input.parentId)).get();
      if (!parent || parent.unitId !== id) throw badRequest("The parent topic must belong to this unit.");
      depth = parent.depth + 1;
      optionCode = parent.kind === "option" ? parent.code : parent.optionCode;
    }
    const count = db.select({ n: sql<number>`count(*)` }).from(topics).where(and(eq(topics.unitId, id), eq(topics.source, "user"))).get()!.n;
    const code = `U${count + 1}`;
    const maxSort = db.select({ m: sql<number>`coalesce(max(${topics.sortOrder}), 0)` }).from(topics).where(eq(topics.unitId, id)).get()!.m;
    const row = {
      id: `${id}:${code}-${newId().slice(0, 6)}`,
      unitId: id,
      parentId: input.parentId ?? null,
      code,
      title: input.title,
      points: input.points ?? [],
      depth,
      sortOrder: maxSort + 1,
      optionCode,
      kind: (depth === 0 ? "topic" : "subtopic") as "topic" | "subtopic",
      source: "user" as const,
      note: "Added by you.",
    };
    db.insert(topics).values(row).run();
    return db.select().from(topics).where(eq(topics.id, row.id)).get();
  });

  app.patch("/api/topics/:id", async (req) => {
    const { id } = params(req, idParam);
    const t = db.select().from(topics).where(eq(topics.id, id)).get();
    if (!t) throw notFound("Topic");
    if (t.source !== "user") throw badRequest("Specification topics come from the curriculum data and cannot be edited here.");
    const patch = body(req, z.object({ title: z.string().trim().min(2).max(200).optional(), points: z.array(z.string().max(500)).max(30).optional() }));
    db.update(topics).set(patch).where(eq(topics.id, id)).run();
    return db.select().from(topics).where(eq(topics.id, id)).get();
  });

  app.delete("/api/topics/:id", async (req) => {
    const { id } = params(req, idParam);
    const t = db.select().from(topics).where(eq(topics.id, id)).get();
    if (!t) throw notFound("Topic");
    if (t.source !== "user") throw badRequest("Only topics you added can be deleted.");
    try {
      db.delete(topics).where(eq(topics.id, id)).run();
    } catch {
      throw new HttpError(409, "Questions, flashcards or mistakes are filed under this topic. Move or delete them first.", "in_use");
    }
    return { ok: true };
  });

  app.get("/api/topics/:id", async (req) => {
    const { id } = params(req, idParam);
    const t = db.select().from(topics).where(eq(topics.id, id)).get();
    if (!t) throw notFound("Topic");
    const unit = db.select().from(units).where(eq(units.id, t.unitId)).get()!;
    const tree = TopicTree.load(db, t.unitId);
    const scope = [...tree.descendants(id)];
    const lesson = cachedLesson(db, id);
    return {
      topic: t,
      unit: { id: unit.id, shortCode: unit.shortCode, name: unit.name, subjectId: unit.subjectId, selectedOption: unit.selectedOption },
      parent: t.parentId ? tree.byId.get(t.parentId) ?? null : null,
      children: (tree.children.get(id) ?? []).map((c) => ({ ...c, progress: db.select().from(topicProgress).where(eq(topicProgress.topicId, c.id)).get() ?? null })),
      progress: db.select().from(topicProgress).where(eq(topicProgress.topicId, id)).get() ?? null,
      lesson: lesson ? { id: lesson.id, content: lesson.content, model: lesson.model, createdAt: lesson.createdAt } : null,
      questionCount: listQuestions(db, { topicId: id, limit: 1 }).total,
      flashcardCount: db.select({ n: sql<number>`count(*)` }).from(flashcards).where(inArray(flashcards.topicId, scope)).get()!.n,
      mistakes: db.select().from(mistakes).where(inArray(mistakes.topicId, scope)).orderBy(desc(mistakes.createdAt)).limit(10).all(),
      notes: db.select().from(notes).where(eq(notes.topicId, id)).orderBy(desc(notes.updatedAt)).all(),
      conversations: db.select({ id: tutorConversations.id, title: tutorConversations.title, updatedAt: tutorConversations.updatedAt }).from(tutorConversations).where(eq(tutorConversations.topicId, id)).orderBy(desc(tutorConversations.updatedAt)).limit(10).all(),
    };
  });

  app.post("/api/topics/:id/lesson", async (req) => {
    const { id } = params(req, idParam);
    const input = body(req, z.object({ regenerate: z.boolean().optional(), request: z.string().max(1000).nullable().optional() }));
    const lesson = await generateLesson(db, ai, id, input);
    return { id: lesson.id, content: lesson.content, model: lesson.model, createdAt: lesson.createdAt };
  });

  app.post("/api/topics/:id/lesson-events", async (req) => {
    const { id } = params(req, idParam);
    const input = body(req, z.object({ type: z.enum(["opened", "completed"]), sessionId: z.string().nullable().optional() }));
    const t = db.select().from(topics).where(eq(topics.id, id)).get();
    if (!t) throw notFound("Topic");
    logEvent(db, { type: input.type === "opened" ? "lesson.opened" : "lesson.completed", sessionId: input.sessionId, unitId: t.unitId, topicId: id });
    let cardsAdded = 0;
    if (input.type === "completed") {
      // Completing a lesson adds its formula cards and the lesson's suggested cards.
      cardsAdded += createCards(db, formulaCardsForTopics(db, t.unitId, [id])).created.length;
      const lesson = cachedLesson(db, id);
      if (lesson) cardsAdded += addLessonFlashcards(db, lesson.id).created.length;
    }
    recomputeUnit(db, t.unitId);
    return { ok: true, cardsAdded, progress: db.select().from(topicProgress).where(eq(topicProgress.topicId, id)).get() ?? null };
  });

  // Notes
  app.get("/api/notes", async (req) => {
    const q = query(req, z.object({ unitId: z.string().optional(), topicId: z.string().optional() }));
    return db
      .select()
      .from(notes)
      .where(and(q.unitId ? eq(notes.unitId, q.unitId) : undefined, q.topicId ? eq(notes.topicId, q.topicId) : undefined))
      .orderBy(desc(notes.updatedAt))
      .limit(200)
      .all();
  });

  const noteInput = z.object({ title: z.string().trim().min(1).max(200), bodyMd: z.string().max(200_000).default(""), unitId: z.string().nullable().optional(), topicId: z.string().nullable().optional() });
  app.post("/api/notes", async (req) => {
    const input = body(req, noteInput);
    if (input.topicId) {
      const t = db.select().from(topics).where(eq(topics.id, input.topicId)).get();
      if (!t) throw notFound("Topic");
      input.unitId = t.unitId;
    }
    const id = newId();
    db.insert(notes).values({ id, title: input.title, bodyMd: input.bodyMd, unitId: input.unitId ?? null, topicId: input.topicId ?? null }).run();
    logEvent(db, { type: "note.saved", unitId: input.unitId, topicId: input.topicId, refId: id });
    return db.select().from(notes).where(eq(notes.id, id)).get();
  });

  app.patch("/api/notes/:id", async (req) => {
    const { id } = params(req, idParam);
    const input = body(req, noteInput.partial());
    const r = db.update(notes).set({ ...input, updatedAt: new Date() }).where(eq(notes.id, id)).run();
    if (!r.changes) throw notFound("Note");
    return db.select().from(notes).where(eq(notes.id, id)).get();
  });

  app.delete("/api/notes/:id", async (req) => {
    const { id } = params(req, idParam);
    const r = db.delete(notes).where(eq(notes.id, id)).run();
    if (!r.changes) throw notFound("Note");
    return { ok: true };
  });
}

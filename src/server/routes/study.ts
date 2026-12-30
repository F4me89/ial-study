import type { FastifyInstance } from "fastify";
import { and, desc, eq, inArray, lt, ne, sql } from "drizzle-orm";
import { z } from "zod";
import type { AppContext } from "../app";
import { body, boolish, HttpError, idParam, notFound, params, query } from "../lib/http";
import { attempts, learningEvents, learningSessions, mistakes, questions, topics, units } from "../db/schema";
import { createSession, deleteSession, listSessions, sessionActivity, updateSessionState } from "../services/sessions";
import { endSessionWithSummary, flashcardsFromText } from "../ai/features";
import { createConversation, deleteConversation, getConversation, listConversations, sendTutorMessage, conversationTranscript } from "../ai/tutor";
import { learningProfile, recommendations, suggestedTopic } from "../services/profile";
import { refreshIfStale, unitSummary, weakTopics } from "../services/progress";
import { flashcardStats } from "../services/flashcards";
import { pickQuestions } from "../services/questions";
import { createQuestionSetDocument } from "../services/documents";
import { eventInSubject, requireSubject, scopeSubject, subjectQuery, subjectUnitIds } from "../services/subjectScope";
import { LEARNING_MODES, WORKSPACE_MODES } from "@shared/constants";

const screenContext = z.object({
  screen: z.string().max(500),
  subjectId: z.string().nullable().optional(),
  unitId: z.string().nullable().optional(),
  topicId: z.string().nullable().optional(),
  questionId: z.string().nullable().optional(),
  attemptId: z.string().nullable().optional(),
  documentId: z.string().nullable().optional(),
  mode: z.string().nullable().optional(),
  note: z.string().max(4000).nullable().optional(),
  imageFileIds: z.array(z.string().regex(/^[a-f0-9]{64}$/)).max(3).nullable().optional(),
});

export function registerStudyRoutes(app: FastifyInstance, { db, ai, storage }: AppContext) {
  // ------------------------------------------------------------------ sessions
  app.post("/api/sessions", async (req) => {
    const input = body(
      req,
      z.object({
        mode: z.enum(LEARNING_MODES),
        subjectId: z.string().nullable().optional(),
        unitIds: z.array(z.string()).max(20),
        topicIds: z.array(z.string()).max(100).optional(),
        title: z.string().max(200).optional(),
        state: z.record(z.string(), z.unknown()).optional(),
      }),
    );
    return createSession(db, input);
  });

  app.get("/api/sessions", async (req) => {
    const q = query(req, z.object({ subjectId: z.string().optional(), status: z.enum(["active", "completed"]).optional(), limit: z.coerce.number().int().optional(), offset: z.coerce.number().int().optional() }));
    return listSessions(db, { ...q, subjectId: requireSubject(db, q) });
  });

  app.get("/api/sessions/:id", async (req) => sessionActivity(db, params(req, idParam).id));

  app.patch("/api/sessions/:id/state", async (req) => {
    const { id } = params(req, idParam);
    return updateSessionState(db, id, body(req, z.record(z.string(), z.unknown())));
  });

  app.post("/api/sessions/:id/end", async (req) => {
    const { id } = params(req, idParam);
    const s = db.select().from(learningSessions).where(eq(learningSessions.id, id)).get();
    if (!s) throw notFound("Session");
    if (s.status === "completed") return s;
    return endSessionWithSummary(db, ai, id);
  });

  app.delete("/api/sessions/:id", async (req) => {
    deleteSession(db, params(req, idParam).id);
    return { ok: true };
  });

  // Builds a practice set from the question bank and opens it in the workspace.
  app.post("/api/practice", async (req) => {
    const input = body(
      req,
      z.object({
        unitIds: z.array(z.string()).min(1).max(20),
        topicIds: z.array(z.string()).max(100).optional(),
        count: z.number().int().min(1).max(40),
        mode: z.enum(WORKSPACE_MODES).default("practice"),
        sources: z.array(z.enum(["official", "ai_generated", "user"])).optional(),
        onlyIncorrect: z.boolean().optional(),
        weakTopics: z.boolean().optional(),
        timeLimitSec: z.number().int().min(60).max(4 * 3600).nullable().optional(),
        sessionId: z.string().nullable().optional(),
        title: z.string().max(200).optional(),
      }),
    );
    const subjectId = requireSubject(db, input);
    let topicIds = input.topicIds ?? [];
    if (input.weakTopics) {
      topicIds = weakTopics(db, { subjectId, unitIds: input.unitIds, limit: 8 }).map((w) => w.topicId);
      if (!topicIds.length) throw new HttpError(404, "No weak topics yet: weak topics come from marked work. Practise some questions first.", "no_weak_topics");
    }
    const ids = pickQuestions(db, { unitIds: input.unitIds, topicIds, count: input.count, sources: input.sources, onlyIncorrect: input.onlyIncorrect });
    if (!ids.length) {
      throw new HttpError(
        404,
        input.onlyIncorrect ? "No questions answered incorrectly in this selection." : "There are no questions for this selection yet. Upload a past paper or generate practice questions.",
        "no_questions",
      );
    }
    return createQuestionSetDocument(db, storage, { questionIds: ids, mode: input.mode, timeLimitSec: input.timeLimitSec, sessionId: input.sessionId, title: input.title });
  });

  // ------------------------------------------------------------------ tutor
  app.post("/api/tutor/conversations", async (req) => {
    const input = body(
      req,
      z.object({
        sessionId: z.string().nullable().optional(),
        subjectId: z.string().nullable().optional(),
        unitId: z.string().nullable().optional(),
        topicId: z.string().nullable().optional(),
        questionId: z.string().nullable().optional(),
        attemptId: z.string().nullable().optional(),
        title: z.string().max(200).nullable().optional(),
      }),
    );
    const conv = createConversation(db, input, ai.modelFor("tutor"));
    return { ...conv, systemPrompt: undefined };
  });

  app.get("/api/tutor/conversations", async (req) => {
    const q = query(req, z.object({ subjectId: z.string().optional(), unitId: z.string().optional(), topicId: z.string().optional(), questionId: z.string().optional(), sessionId: z.string().optional(), limit: z.coerce.number().int().optional() }));
    return listConversations(db, { ...q, subjectId: q.questionId || q.sessionId ? scopeSubject(db, q) : requireSubject(db, q) });
  });

  app.get("/api/tutor/conversations/:id", async (req) => getConversation(db, params(req, idParam).id));

  app.delete("/api/tutor/conversations/:id", async (req) => {
    deleteConversation(db, params(req, idParam).id);
    return { ok: true };
  });

  // Streams the reply as server-sent events: "delta" events, then "done" or "error".
  app.post("/api/tutor/conversations/:id/messages", async (req, reply) => {
    const { id } = params(req, idParam);
    const input = body(req, z.object({ text: z.string().min(1).max(20_000), clientId: z.string().min(8).max(64), context: screenContext }));
    if (!ai.configured) throw new HttpError(503, `The tutor needs an Anthropic API key. ${ai.apiKeyHelp}`, "ai_unavailable");
    const controller = new AbortController();
    reply.hijack();
    const res = reply.raw;
    res.writeHead(200, {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
      "x-accel-buffering": "no",
    });
    const send = (event: string, data: unknown) => {
      if (!res.writableEnded) res.write(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
    };
    req.raw.on("close", () => {
      if (!res.writableEnded) controller.abort();
    });
    const heartbeat = setInterval(() => res.write(": keep-alive\n\n"), 15_000);
    try {
      const result = await sendTutorMessage(db, ai, storage, id, { ...input, signal: controller.signal }, (delta) => send("delta", { text: delta }));
      send("done", result);
    } catch (err) {
      const e = err instanceof HttpError ? err : new HttpError(500, err instanceof Error ? err.message : "Tutor error", "ai_error");
      send("error", { error: e.message, code: e.code, status: e.statusCode });
    } finally {
      clearInterval(heartbeat);
      res.end();
    }
  });

  app.post("/api/tutor/conversations/:id/flashcards", async (req) => {
    const { id } = params(req, idParam);
    const { conversation } = getConversation(db, id);
    if (!conversation.unitId) throw new HttpError(400, "This conversation is not linked to a unit, so its cards have nowhere to go. Start the conversation from a unit or topic.", "no_unit");
    const transcript = conversationTranscript(db, id);
    if (transcript.length < 40) throw new HttpError(400, "The conversation is too short to make cards from.", "too_short");
    return flashcardsFromText(db, ai, { unitId: conversation.unitId, topicId: conversation.topicId, text: transcript, source: "tutor", sourceRef: `conversation:${id}` });
  });

  // ------------------------------------------------------------------ progress
  app.get("/api/progress", async (req) => {
    const subjectId = requireSubject(db, query(req, subjectQuery));
    refreshIfStale(db);
    const unitRows = db.select().from(units).where(eq(units.subjectId, subjectId)).all();
    return unitRows.map((u) => ({ ...unitSummary(db, u.id), subjectId: u.subjectId, shortCode: u.shortCode, name: u.name, status: u.status, level: u.level }));
  });

  app.get("/api/profile", async (req) => {
    const subjectId = requireSubject(db, query(req, subjectQuery));
    refreshIfStale(db);
    return learningProfile(db, subjectId);
  });

  app.get("/api/recommendations", async (req) => recommendations(db, requireSubject(db, query(req, subjectQuery))));

  app.get("/api/dashboard", async (req) => {
    const subjectId = requireSubject(db, query(req, subjectQuery));
    const unitIds = subjectUnitIds(db, subjectId);
    refreshIfStale(db);
    const activeSessions = listSessions(db, { subjectId, status: "active", limit: 5 });
    const recentSessions = listSessions(db, { subjectId, status: "completed", limit: 5 });
    const recentResults = db
      .select({
        attemptId: attempts.id,
        questionId: attempts.questionId,
        title: questions.title,
        unitId: questions.unitId,
        marksAwarded: attempts.marksAwarded,
        marksAvailable: attempts.marksAvailable,
        selfMark: attempts.selfMark,
        markedBy: attempts.markedBy,
        score: attempts.score,
        mode: attempts.mode,
        submittedAt: attempts.submittedAt,
      })
      .from(attempts)
      .innerJoin(questions, eq(questions.id, attempts.questionId))
      .where(and(eq(attempts.status, "marked"), inArray(questions.unitId, unitIds)))
      .orderBy(desc(attempts.submittedAt))
      .limit(8)
      .all();
    const pending = db
      .select({ id: attempts.id, title: questions.title, status: attempts.status, transcriptionStatus: attempts.transcriptionStatus, error: attempts.error })
      .from(attempts)
      .innerJoin(questions, eq(questions.id, attempts.questionId))
      .where(and(eq(attempts.status, "submitted"), inArray(questions.unitId, unitIds)))
      .orderBy(desc(attempts.submittedAt))
      .limit(10)
      .all();
    const unitRows = db.select().from(units).where(and(ne(units.status, "excluded"), eq(units.subjectId, subjectId))).all();
    const today = new Date().toISOString().slice(0, 10);
    return {
      activeSessions,
      recentSessions,
      recentResults,
      pendingAttempts: pending,
      recentActivity: recentEvents(db, { subjectId, limit: 12 }),
      weakTopics: weakTopics(db, { subjectId, limit: 6 }),
      flashcards: flashcardStats(db, subjectId),
      recommendations: recommendations(db, subjectId).slice(0, 6),
      suggestedTopic: suggestedTopic(db, subjectId),
      upcomingExams: unitRows
        .filter((u) => u.examDate && u.examDate >= today)
        .sort((a, b) => a.examDate!.localeCompare(b.examDate!))
        .map((u) => ({ unitId: u.id, shortCode: u.shortCode, name: u.name, examDate: u.examDate })),
      units: unitRows.map((u) => ({ ...unitSummary(db, u.id), subjectId: u.subjectId, shortCode: u.shortCode, name: u.name })),
      ai: ai.status(),
    };
  });

  // ------------------------------------------------------------------ history
  app.get("/api/history", async (req) => {
    const q = query(req, z.object({ subjectId: z.string().optional(), before: z.coerce.number().optional(), unitId: z.string().optional(), type: z.string().optional(), limit: z.coerce.number().int().min(1).max(200).default(50) }));
    return recentEvents(db, { ...q, subjectId: requireSubject(db, q) });
  });

  app.get("/api/attempts", async (req) => {
    const q = query(
      req,
      z.object({ subjectId: z.string().optional(), unitId: z.string().optional(), questionId: z.string().optional(), documentId: z.string().optional(), status: z.string().optional(), limit: z.coerce.number().int().min(1).max(200).default(50), before: z.coerce.number().optional() }),
    );
    // The answers to one question or document need no subject. Every other list covers one subject.
    const subjectId = q.questionId || q.documentId ? scopeSubject(db, q) : requireSubject(db, q);
    return db
      .select({
        id: attempts.id,
        questionId: attempts.questionId,
        title: questions.title,
        source: questions.source,
        unitId: questions.unitId,
        status: attempts.status,
        transcriptionStatus: attempts.transcriptionStatus,
        handwritten: sql<boolean>`json_array_length(${attempts.imageFileIds}) > 0`.mapWith(Boolean),
        marksAwarded: attempts.marksAwarded,
        marksAvailable: attempts.marksAvailable,
        selfMark: attempts.selfMark,
        markedBy: attempts.markedBy,
        score: attempts.score,
        mode: attempts.mode,
        submittedAt: attempts.submittedAt,
        createdAt: attempts.createdAt,
        documentId: attempts.documentId,
        error: attempts.error,
        markingModel: sql<string | null>`(select m.model from markings m where m.attempt_id = ${attempts.id} order by m.created_at desc limit 1)`,
      })
      .from(attempts)
      .innerJoin(questions, eq(questions.id, attempts.questionId))
      .where(
        and(
          q.unitId ? eq(questions.unitId, q.unitId) : subjectId ? inArray(questions.unitId, subjectUnitIds(db, subjectId)) : undefined,
          q.questionId ? eq(attempts.questionId, q.questionId) : undefined,
          q.documentId ? eq(attempts.documentId, q.documentId) : undefined,
          q.status ? eq(attempts.status, q.status as "marked") : undefined,
          q.before ? lt(attempts.createdAt, new Date(q.before)) : undefined,
        ),
      )
      .orderBy(desc(attempts.createdAt))
      .limit(q.limit)
      .all();
  });

  // ------------------------------------------------------------------ mistakes
  app.get("/api/mistakes", async (req) => {
    const q = query(req, z.object({ subjectId: z.string().optional(), unitId: z.string().optional(), topicId: z.string().optional(), resolved: boolish.optional(), limit: z.coerce.number().int().min(1).max(300).default(100) }));
    const subjectId = requireSubject(db, q);
    return db
      .select({
        id: mistakes.id,
        attemptId: mistakes.attemptId,
        questionId: mistakes.questionId,
        questionTitle: questions.title,
        unitId: mistakes.unitId,
        topicId: mistakes.topicId,
        topicCode: topics.code,
        topicTitle: topics.title,
        category: mistakes.category,
        description: mistakes.description,
        marksLost: mistakes.marksLost,
        resolved: mistakes.resolved,
        createdAt: mistakes.createdAt,
      })
      .from(mistakes)
      .innerJoin(questions, eq(questions.id, mistakes.questionId))
      .leftJoin(topics, eq(topics.id, mistakes.topicId))
      .where(
        and(
          q.unitId ? eq(mistakes.unitId, q.unitId) : inArray(mistakes.unitId, subjectUnitIds(db, subjectId)),
          q.topicId ? eq(mistakes.topicId, q.topicId) : undefined,
          q.resolved !== undefined ? eq(mistakes.resolved, q.resolved) : undefined,
        ),
      )
      .orderBy(desc(mistakes.createdAt))
      .limit(q.limit)
      .all();
  });

  app.patch("/api/mistakes/:id", async (req) => {
    const { id } = params(req, idParam);
    const input = body(req, z.object({ resolved: z.boolean() }));
    const r = db.update(mistakes).set({ resolved: input.resolved }).where(eq(mistakes.id, id)).run();
    if (!r.changes) throw notFound("Mistake");
    return { ok: true };
  });
}

const EVENT_TEXT: Record<string, string> = {
  "session.started": "Started a session",
  "session.ended": "Finished a session",
  "lesson.opened": "Opened a lesson",
  "lesson.generated": "Generated a lesson",
  "lesson.completed": "Completed a lesson",
  "tutor.message": "Asked the tutor",
  "question.generated": "Generated practice questions",
  "attempt.submitted": "Submitted answers",
  "attempt.marked": "Answer marked",
  "flashcard.reviewed": "Reviewed a flashcard",
  "flashcards.created": "Added flashcards",
  "paper.uploaded": "Uploaded a paper",
  "paper.indexed": "Indexed a paper",
  "document.opened": "Opened the workspace",
  "document.finished": "Finished a paper or question set",
  "document.reopened": "Reopened a paper or question set",
  "note.saved": "Saved a note",
};

/** Recent events of a subject with readable labels. Flashcard reviews are grouped per hour to keep the list short. */
function recentEvents(db: AppContext["db"], opts: { subjectId: string; limit: number; before?: number; unitId?: string; type?: string }) {
  const { subjectId, limit, before, unitId, type } = opts;
  const rows = db
    .select({
      id: learningEvents.id,
      type: learningEvents.type,
      sessionId: learningEvents.sessionId,
      unitId: learningEvents.unitId,
      topicId: learningEvents.topicId,
      refId: learningEvents.refId,
      payload: learningEvents.payload,
      createdAt: learningEvents.createdAt,
      unitShortCode: units.shortCode,
      topicCode: topics.code,
      topicTitle: topics.title,
    })
    .from(learningEvents)
    .leftJoin(units, eq(units.id, learningEvents.unitId))
    .leftJoin(topics, eq(topics.id, learningEvents.topicId))
    .where(
      and(
        before ? lt(learningEvents.createdAt, new Date(before)) : undefined,
        unitId ? eq(learningEvents.unitId, unitId) : eventInSubject(db, subjectId),
        type ? eq(learningEvents.type, type) : undefined,
      ),
    )
    .orderBy(desc(learningEvents.createdAt))
    .limit(limit * 4)
    .all();
  // oldestAt is the time of the oldest raw event folded into an entry: the cursor for the next page.
  const out: (typeof rows[number] & { label: string; count: number; oldestAt: Date })[] = [];
  for (const r of rows) {
    const prev = out[out.length - 1];
    const sameHour = prev && prev.type === r.type && r.type === "flashcard.reviewed" && prev.createdAt.getTime() - r.createdAt.getTime() < 3_600_000;
    if (sameHour) {
      prev.count++;
      prev.label = `Reviewed ${prev.count} flashcards`;
      prev.oldestAt = r.createdAt;
      continue;
    }
    // The next page starts strictly before the oldest time on this one, so a page never ends
    // between two events logged in the same millisecond.
    if (out.length >= limit && r.createdAt.getTime() !== prev.oldestAt.getTime()) break;
    out.push({ ...r, label: EVENT_TEXT[r.type] ?? r.type, count: 1, oldestAt: r.createdAt });
  }
  return out;
}


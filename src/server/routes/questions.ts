import type { FastifyInstance, FastifyRequest } from "fastify";
import { and, asc, desc, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";
import type { AppContext } from "../app";
import { badRequest, body, boolish, HttpError, idParam, notFound, params, query } from "../lib/http";
import { attempts, questions, resources, units } from "../db/schema";
import { newId } from "../lib/ids";
import { getQuestion, insertQuestion, listQuestions, QUESTION_STATUS_FILTERS, seriesRank, topicFiles, updateQuestion } from "../services/questions";
import { catalogueInfo } from "../services/catalogue";
import { generateQuestions, indexResource, writeExaminerTips } from "../ai/features";
import { logEvent } from "../services/events";
import { requireSubject, scopeSubject } from "../services/subjectScope";
import { QUESTION_SOURCES, RESOURCE_KINDS, SERIES } from "@shared/constants";

const optionalInt = z.coerce.number().int().optional();

export async function readUpload(req: FastifyRequest) {
  const part = await req.file();
  if (!part) throw badRequest("No file was uploaded.");
  const data = await part.toBuffer();
  const fields: Record<string, string> = {};
  for (const [k, v] of Object.entries(part.fields)) {
    const f = Array.isArray(v) ? v[0] : v;
    if (f && "value" in f && typeof f.value === "string") fields[k] = f.value;
  }
  return { data, filename: part.filename, mime: part.mimetype, fields };
}

export function registerQuestionRoutes(app: FastifyInstance, { db, ai, storage }: AppContext) {
  // ------------------------------------------------------------------ question bank
  app.get("/api/questions", async (req) => {
    const q = query(
      req,
      z.object({
        subjectId: z.string().optional(),
        unitId: z.string().optional(),
        topicId: z.string().optional(),
        source: z.enum(QUESTION_SOURCES).optional(),
        difficultyMin: optionalInt,
        difficultyMax: optionalInt,
        year: optionalInt,
        series: z.string().optional(),
        paperCode: z.string().optional(),
        resourceId: z.string().optional(),
        search: z.string().max(200).optional(),
        status: z.enum(QUESTION_STATUS_FILTERS).optional(),
        includeArchived: boolish.optional(),
        allOptions: boolish.optional(),
        sort: z.enum(["year", "marks"]).optional(),
        limit: optionalInt,
        offset: optionalInt,
      }),
    );
    // A paper's own questions need no subject. Every other list covers one subject.
    if (q.resourceId) scopeSubject(db, q);
    else requireSubject(db, q);
    return listQuestions(db, q);
  });

  app.get("/api/topics/:id/files", async (req) => {
    const { id } = params(req, idParam);
    return { files: await Promise.all(topicFiles(db, id).map(async (f) => ({ ...f, stored: await storage.isStored(f.id) }))) };
  });

  app.get("/api/questions/:id", async (req) => getQuestion(db, params(req, idParam).id));

  app.post("/api/questions/:id/examiner-tips", async (req) => {
    const row = await writeExaminerTips(db, ai, storage, params(req, idParam).id);
    return { ...row.tips, model: row.model };
  });

  app.post("/api/questions", async (req) => {
    const input = body(
      req,
      z.object({
        unitId: z.string(),
        topicId: z.string().nullable().optional(),
        title: z.string().trim().min(2).max(300),
        marks: z.number().int().min(1).max(200),
        difficulty: z.number().int().min(1).max(5).optional(),
        contentMd: z.string().min(1).max(50_000),
        markSchemeMd: z.string().max(50_000).nullable().optional(),
        solutionMd: z.string().max(50_000).nullable().optional(),
      }),
    );
    return insertQuestion(db, { ...input, source: "user" });
  });

  app.patch("/api/questions/:id", async (req) => {
    const { id } = params(req, idParam);
    const input = body(
      req,
      z.object({
        topicId: z.string().nullable().optional(),
        extraTopicIds: z.array(z.string()).max(10).optional(),
        title: z.string().trim().min(2).max(300).optional(),
        difficulty: z.number().int().min(1).max(5).optional(),
        marks: z.number().int().min(1).max(200).optional(),
        questionNumber: z.string().max(20).nullable().optional(),
        pageStart: z.number().int().min(1).nullable().optional(),
        pageEnd: z.number().int().min(1).nullable().optional(),
        msPageStart: z.number().int().min(1).nullable().optional(),
        msPageEnd: z.number().int().min(1).nullable().optional(),
        contentMd: z.string().max(50_000).nullable().optional(),
        markSchemeMd: z.string().max(50_000).nullable().optional(),
        solutionMd: z.string().max(50_000).nullable().optional(),
        archived: z.boolean().optional(),
      }),
    );
    return updateQuestion(db, id, input);
  });

  app.post("/api/questions/generate", async (req) => {
    const input = body(
      req,
      z.object({
        unitId: z.string(),
        topicIds: z.array(z.string()).max(20).default([]),
        count: z.number().int().min(1).max(8).default(3),
        difficulty: z.number().int().min(1).max(5).nullable().optional(),
        style: z.string().max(1000).nullable().optional(),
      }),
    );
    const saved = await generateQuestions(db, ai, input);
    return { questions: saved };
  });

  // ------------------------------------------------------------------ uploaded papers
  app.post("/api/resources", async (req) => {
    const up = await readUpload(req);
    const meta = z
      .object({
        kind: z.enum(RESOURCE_KINDS),
        unitId: z.string().optional().transform((v) => v || undefined),
        title: z.string().trim().max(200).optional(),
        series: z.string().optional().transform((v) => v || undefined),
        year: z.coerce.number().int().min(2000).max(2100).optional().or(z.literal("").transform(() => undefined)),
        paperCode: z.string().max(40).optional().transform((v) => v || undefined),
        isOfficial: z.enum(["true", "false"]).default("false").transform((v) => v === "true"),
        notes: z.string().max(2000).optional(),
        markSchemeFor: z.string().optional().transform((v) => v || undefined),
      })
      .safeParse(up.fields);
    if (!meta.success) throw badRequest(`Invalid details: ${meta.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
    const m = meta.data;
    if (m.series && !(SERIES as readonly string[]).includes(m.series)) throw badRequest(`Unknown series ${m.series}.`);
    if (m.unitId && !db.select({ id: units.id }).from(units).where(eq(units.id, m.unitId)).get()) throw notFound("Unit");
    const file = await storage.save(up.data, up.filename, up.mime);
    const id = newId();
    const unit = m.unitId ? db.select().from(units).where(eq(units.id, m.unitId)).get() : null;
    const title = m.title || [unit?.shortCode, m.series, m.year, m.kind.replace("_", " ")].filter(Boolean).join(" ") || up.filename;
    db.insert(resources)
      .values({ id, kind: m.kind, unitId: m.unitId ?? null, title, series: m.series ?? null, year: m.year ?? null, paperCode: m.paperCode ?? null, isOfficial: m.isOfficial, fileId: file.id, notes: m.notes ?? null })
      .run();
    // A mark scheme uploaded from a paper's page is linked to that paper straight away.
    if (m.markSchemeFor && m.kind === "mark_scheme") {
      db.update(resources).set({ markSchemeId: id, updatedAt: new Date() }).where(eq(resources.id, m.markSchemeFor)).run();
    }
    logEvent(db, { type: "paper.uploaded", unitId: m.unitId, refId: id, payload: { kind: m.kind } });
    return { ...db.select().from(resources).where(eq(resources.id, id)).get(), file };
  });

  app.get("/api/resources", async (req) => {
    const q = query(req, z.object({ subjectId: z.string().optional(), unitId: z.string().optional(), kind: z.enum(RESOURCE_KINDS).optional(), studyOnly: boolish.optional() }));
    const subjectId = requireSubject(db, q);
    return db
      .select({
        r: resources,
        unitShortCode: units.shortCode,
        subjectId: units.subjectId,
        pageCount: sql<number | null>`(select page_count from files f where f.id = ${resources.fileId})`,
        stored: sql<number>`(select f.storage_path <> '' from files f where f.id = ${resources.fileId})`,
        questionCount: sql<number>`(select count(*) from questions q where q.resource_id = ${resources.id} and q.archived = 0)`,
        attemptCount: sql<number>`(select count(*) from attempts a join questions q on q.id = a.question_id where q.resource_id = ${resources.id})`,
      })
      .from(resources)
      .leftJoin(units, eq(units.id, resources.unitId))
      .where(
        and(
          // A document never filed under a unit shows in every subject, so it can be found and filed.
          q.unitId ? eq(resources.unitId, q.unitId) : sql`(${resources.unitId} is null or ${units.subjectId} = ${subjectId})`,
          // Booklets have their own page and are listed under their topics.
          q.kind ? eq(resources.kind, q.kind) : ne(resources.kind, "booklet"),
          // Units the student studies, plus documents not tied to a unit.
          q.studyOnly ? sql`(${resources.unitId} is null or ${units.status} <> 'excluded')` : undefined,
        ),
      )
      .orderBy(asc(units.sortOrder), desc(resources.year), desc(seriesRank(resources.series)), asc(resources.paperCode), asc(resources.kind))
      .all()
      .map((row) => ({
        ...row.r,
        unitShortCode: row.unitShortCode,
        subjectId: row.subjectId,
        pageCount: row.pageCount,
        questionCount: row.questionCount,
        attemptCount: row.attemptCount,
        /** The PDF is on this device (or server). Catalogue documents are downloaded when first opened. */
        stored: Boolean(row.stored),
      }));
  });

  app.get("/api/resources/:id", async (req) => {
    const { id } = params(req, idParam);
    const r = db.select().from(resources).where(eq(resources.id, id)).get();
    if (!r) throw notFound("Resource");
    const qs = db.select().from(questions).where(eq(questions.resourceId, id)).orderBy(asc(sql`cast(${questions.questionNumber} as integer)`), asc(questions.questionNumber)).all();
    const link = (rid: string | null) => (rid ? db.select({ id: resources.id, title: resources.title, fileId: resources.fileId, indexingStatus: resources.indexingStatus }).from(resources).where(eq(resources.id, rid)).get() ?? null : null);
    return { resource: r, file: storage.get(r.fileId), questions: qs, markScheme: link(r.markSchemeId), examinerReport: link(r.examinerReportId) };
  });

  app.patch("/api/resources/:id", async (req) => {
    const { id } = params(req, idParam);
    const r = db.select().from(resources).where(eq(resources.id, id)).get();
    if (!r) throw notFound("Resource");
    const input = body(
      req,
      z.object({
        title: z.string().trim().min(1).max(200).optional(),
        unitId: z.string().nullable().optional(),
        series: z.enum(SERIES).nullable().optional(),
        year: z.number().int().min(2000).max(2100).nullable().optional(),
        paperCode: z.string().max(40).nullable().optional(),
        isOfficial: z.boolean().optional(),
        notes: z.string().max(2000).nullable().optional(),
        markSchemeId: z.string().nullable().optional(),
        examinerReportId: z.string().nullable().optional(),
      }),
    );
    for (const [key, kind] of [
      ["markSchemeId", "mark_scheme"],
      ["examinerReportId", "examiner_report"],
    ] as const) {
      const target = input[key];
      if (target) {
        const t = db.select().from(resources).where(eq(resources.id, target)).get();
        if (!t || t.kind !== kind) throw badRequest(`${key === "markSchemeId" ? "Mark scheme" : "Examiner report"} not found.`);
      }
    }
    if (input.unitId && input.unitId !== r.unitId) {
      const used = db.select({ n: sql<number>`count(*)` }).from(questions).where(eq(questions.resourceId, id)).get()!.n;
      if (used) throw badRequest("This paper already has indexed questions filed under its unit. Delete them first to change the unit.");
    }
    db.update(resources).set({ ...input, updatedAt: new Date() }).where(eq(resources.id, id)).run();
    if (input.markSchemeId !== undefined) {
      db.update(questions).set({ markSchemeResourceId: input.markSchemeId }).where(eq(questions.resourceId, id)).run();
    }
    return db.select().from(resources).where(eq(resources.id, id)).get();
  });

  app.delete("/api/resources/:id", async (req) => {
    const { id } = params(req, idParam);
    const r = db.select().from(resources).where(eq(resources.id, id)).get();
    if (!r) throw notFound("Resource");
    if (r.catalogueKey) throw badRequest("This document is part of the built-in catalogue, so it stays. Archive any of its questions you do not want to see.");
    const used = db
      .select({ n: sql<number>`count(*)` })
      .from(attempts)
      .innerJoin(questions, eq(questions.id, attempts.questionId))
      .where(eq(questions.resourceId, id))
      .get()!.n;
    if (used) throw new HttpError(409, "You have answers to questions from this paper. Archive its questions instead of deleting it, so your history stays intact.", "in_use");
    db.$client.transaction(() => {
      db.update(resources).set({ markSchemeId: null }).where(eq(resources.markSchemeId, id)).run();
      db.update(resources).set({ examinerReportId: null }).where(eq(resources.examinerReportId, id)).run();
      db.delete(questions).where(eq(questions.resourceId, id)).run();
      db.delete(resources).where(eq(resources.id, id)).run();
    })();
    return { ok: true };
  });

  app.post("/api/resources/:id/index", async (req) => indexResource(db, ai, storage, params(req, idParam).id));

  // Manual indexing: works without AI.
  app.post("/api/resources/:id/questions", async (req) => {
    const { id } = params(req, idParam);
    const r = db.select().from(resources).where(eq(resources.id, id)).get();
    if (!r) throw notFound("Resource");
    if (!r.unitId) throw badRequest("Set the paper's unit first.");
    const input = body(
      req,
      z.object({
        questionNumber: z.string().trim().min(1).max(20),
        title: z.string().trim().min(2).max(300),
        marks: z.number().int().min(1).max(200),
        pageStart: z.number().int().min(1),
        pageEnd: z.number().int().min(1),
        topicId: z.string().nullable().optional(),
        msPageStart: z.number().int().min(1).nullable().optional(),
        msPageEnd: z.number().int().min(1).nullable().optional(),
      }),
    );
    const pages = storage.get(r.fileId)?.pageCount ?? 9999;
    if (input.pageEnd < input.pageStart || input.pageEnd > pages) throw badRequest(`Pages must be within 1 to ${pages}, with the end page not before the start page.`);
    if (db.select({ id: questions.id }).from(questions).where(and(eq(questions.resourceId, id), eq(questions.questionNumber, input.questionNumber))).get()) {
      throw badRequest(`Question ${input.questionNumber} is already listed for this paper.`);
    }
    return insertQuestion(db, {
      unitId: r.unitId,
      topicId: input.topicId,
      source: r.isOfficial ? "official" : "user",
      resourceId: id,
      questionNumber: input.questionNumber,
      title: input.title,
      marks: input.marks,
      pageStart: input.pageStart,
      pageEnd: input.pageEnd,
      markSchemeResourceId: r.markSchemeId,
      msPageStart: input.msPageStart ?? null,
      msPageEnd: input.msPageEnd ?? null,
    });
  });

  // ------------------------------------------------------------------ files
  app.post("/api/files", async (req) => {
    const up = await readUpload(req);
    const f = await storage.save(up.data, up.filename || "upload", up.mime);
    return { id: f.id, mime: f.mime, size: f.size, pageCount: f.pageCount };
  });

  // ------------------------------------------------------------------ Pearson catalogue
  app.get("/api/catalogue", async () => catalogueInfo(db));

  /** Downloads an official document from Pearson now, so it opens without a connection later. */
  app.post("/api/files/:id/download", async (req) => {
    const { id } = params(req, z.object({ id: z.string().regex(/^[a-f0-9]{64}$/) }));
    const f = storage.get(id);
    if (!f) throw notFound("File");
    if (await storage.isStored(id)) return { id, stored: true, downloaded: false };
    if (!f.sourceUrl) throw notFound("File");
    await storage.download(id);
    return { id, stored: true, downloaded: true };
  });

  /** The student's own copy of a document the app could not download. */
  app.post("/api/files/:id/upload", async (req) => {
    const { id } = params(req, z.object({ id: z.string().regex(/^[a-f0-9]{64}$/) }));
    const up = await readUpload(req);
    return storage.attach(id, up.data);
  });

  /** Where a file came from, for offering the site's own link when a download fails. */
  app.get("/api/files/:id/info", async (req) => {
    const { id } = params(req, z.object({ id: z.string().regex(/^[a-f0-9]{64}$/) }));
    const f = storage.get(id);
    if (!f) throw notFound("File");
    return { id: f.id, name: f.originalName, pageCount: f.pageCount, sourceUrl: f.sourceUrl, stored: await storage.isStored(id) };
  });

  app.get("/api/files/:id", async (req, reply) => {
    const { id } = params(req, z.object({ id: z.string().regex(/^[a-f0-9]{64}$/) }));
    const f = await storage.read(id);
    if (!f) throw notFound("File");
    reply.header("cache-control", "private, max-age=31536000, immutable");
    reply.header("content-disposition", `inline; filename="${encodeURIComponent(f.name)}"`);
    return reply.type(f.mime).send(f.data);
  });
}

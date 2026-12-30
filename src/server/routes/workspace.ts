import type { FastifyInstance } from "fastify";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";
import type { AppContext } from "../app";
import { badRequest, body, boolish, HttpError, idParam, notFound, params, query } from "../lib/http";
import { aiUsage, attempts, markings, mistakes, questions, resources, workspaceDocuments } from "../db/schema";
import { syncRequest } from "@shared/sync";
import { WORKSPACE_MODES, EXAM_CONDITION_MODES, isBookletSource, type WorkspaceMode } from "@shared/constants";
import { applySyncOps } from "../services/ink";
import { createNotebook, createPaperDocument, createQuestionSetDocument, deleteDocument, documentAttempts, finishDocument, getDocumentBundle, listDocuments, refreshPaperQuestions, renameDocument, reopenDocument, submitDocument, touchDocument } from "../services/documents";
import { exportDocumentPdf } from "../services/pdfExport";
import { confirmTranscription, isBeingRead, markAttempt, transcribeAttempt } from "../ai/features";
import { tutorTurnsForDocument } from "../ai/tutor";
import { newId } from "../lib/ids";
import { logEvent } from "../services/events";
import { requireSubject, scopeSubject } from "../services/subjectScope";
import { bookletOf, tipsFor } from "../services/questions";
import { attemptCost } from "../services/aiCosts";

export function registerWorkspaceRoutes(app: FastifyInstance, { db, ai, storage }: AppContext) {
  app.post("/api/documents", async (req) => {
    const input = body(
      req,
      z.discriminatedUnion("kind", [
        z.object({ kind: z.literal("paper"), resourceId: z.string(), mode: z.enum(WORKSPACE_MODES), timeLimitSec: z.number().int().min(60).max(5 * 3600).nullable().optional(), sessionId: z.string().nullable().optional(), title: z.string().max(200).optional() }),
        z.object({ kind: z.literal("questions"), questionIds: z.array(z.string()).min(1).max(60), mode: z.enum(WORKSPACE_MODES), timeLimitSec: z.number().int().min(60).max(5 * 3600).nullable().optional(), sessionId: z.string().nullable().optional(), title: z.string().max(200).optional() }),
        z.object({ kind: z.literal("notebook"), title: z.string().max(200), unitId: z.string().nullable().optional(), sessionId: z.string().nullable().optional() }),
      ]),
    );
    if (input.kind === "paper") return createPaperDocument(db, storage, input);
    if (input.kind === "questions") return createQuestionSetDocument(db, storage, input);
    return createNotebook(db, input);
  });

  app.get("/api/documents", async (req) => {
    const q = query(req, z.object({ subjectId: z.string().optional(), status: z.enum(["in_progress", "submitted", "marked"]).optional(), sessionId: z.string().optional(), resourceId: z.string().optional(), limit: z.coerce.number().int().optional() }));
    // The work on one paper, or in one session, needs no subject. Every other list covers one subject.
    return listDocuments(db, { ...q, subjectId: q.resourceId || q.sessionId ? scopeSubject(db, q) : requireSubject(db, q) });
  });

  app.get("/api/documents/:id", async (req) => getDocumentBundle(db, params(req, idParam).id));

  // Called when the workspace opens a document. A paper started before its questions were
  // indexed is linked to them here, so its answers can be marked.
  app.post("/api/documents/:id/open", async (req) => {
    const { id } = params(req, idParam);
    touchDocument(db, id);
    return { ok: true, questionsChanged: refreshPaperQuestions(db, id) };
  });

  app.patch("/api/documents/:id", async (req) => {
    const { id } = params(req, idParam);
    const input = body(req, z.object({ title: z.string().min(1).max(200) }));
    renameDocument(db, id, input.title);
    return { ok: true };
  });

  app.delete("/api/documents/:id", async (req) => {
    deleteDocument(db, params(req, idParam).id);
    return { ok: true };
  });

  // Offline operation log. Idempotent: replaying a batch changes nothing the second time.
  app.post("/api/sync", async (req) => applySyncOps(db, body(req, syncRequest).ops));

  app.post("/api/documents/:id/submit", async (req) => {
    const { id } = params(req, idParam);
    const doc = db.select().from(workspaceDocuments).where(eq(workspaceDocuments.id, id)).get();
    if (!doc) throw notFound("Document");
    const input = body(
      req,
      z.object({
        answers: z
          .array(
            z.object({
              questionId: z.string(),
              pageIds: z.array(z.string()).max(60),
              imageFileIds: z.array(z.string().regex(/^[a-f0-9]{64}$/)).max(20),
              typedAnswer: z.string().max(60_000).nullable().optional(),
            }),
          )
          .min(1)
          .max(60),
        timeSpentSec: z.number().int().min(0).nullable().optional(),
      }),
    );
    // Help from the tutor while the document was open is recorded with the attempt.
    const turns = tutorTurnsForDocument(db, id);
    const exam = EXAM_CONDITION_MODES.includes(doc.mode as WorkspaceMode);
    const ids = submitDocument(db, id, { ...input, hintsUsed: exam ? turns : 0, tutorAssisted: turns > 0 || doc.mode === "tutor_assisted" });
    return { attemptIds: ids, attempts: documentAttempts(db, id).filter((a) => ids.includes(a.id)), examConditionsKept: exam && turns === 0 };
  });

  // Finishing locks the paper. Reopening unlocks it, including papers locked by earlier versions of the app.
  app.post("/api/documents/:id/finish", async (req) => ({ document: finishDocument(db, params(req, idParam).id) }));
  app.post("/api/documents/:id/reopen", async (req) => ({ document: reopenDocument(db, params(req, idParam).id) }));

  app.get("/api/documents/:id/export.pdf", async (req, reply) => {
    const { id } = params(req, idParam);
    const q = query(req, z.object({ feedback: boolish.optional() }));
    const { bytes, filename } = await exportDocumentPdf(db, storage, id, { includeFeedback: q.feedback });
    reply.header("content-disposition", `attachment; filename="${filename}"`);
    return reply.type("application/pdf").send(Buffer.from(bytes));
  });

  // ------------------------------------------------------------------ attempts
  // A typed answer without the handwriting workspace (useful for long essays).
  app.post("/api/attempts", async (req) => {
    const input = body(
      req,
      z.object({ questionId: z.string(), typedAnswer: z.string().min(1).max(60_000), mode: z.enum(WORKSPACE_MODES).default("practice"), sessionId: z.string().nullable().optional(), timeSpentSec: z.number().int().min(0).nullable().optional() }),
    );
    const q = db.select().from(questions).where(eq(questions.id, input.questionId)).get();
    if (!q) throw notFound("Question");
    if (isBookletSource(q.source)) throw badRequest("Booklet questions are answered in their booklet.");
    const id = newId();
    const now = new Date();
    db.insert(attempts)
      .values({ id, questionId: q.id, sessionId: input.sessionId ?? null, mode: input.mode, status: "submitted", typedAnswer: input.typedAnswer, transcriptionStatus: "none", submittedAt: now, timeSpentSec: input.timeSpentSec ?? null, marksAvailable: q.marks, createdAt: now })
      .run();
    logEvent(db, { type: "attempt.submitted", sessionId: input.sessionId, unitId: q.unitId, topicId: q.topicId, refId: id, payload: { typed: true } });
    return { id };
  });

  app.get("/api/attempts/:id", async (req) => {
    const { id } = params(req, idParam);
    const a = db.select().from(attempts).where(eq(attempts.id, id)).get();
    if (!a) throw notFound("Attempt");
    const q = db.select().from(questions).where(eq(questions.id, a.questionId)).get()!;
    const resource = q.resourceId ? db.select({ key: resources.catalogueKey }).from(resources).where(eq(resources.id, q.resourceId)).get() : null;
    const document = a.documentId
      ? (db.select({ id: workspaceDocuments.id, title: workspaceDocuments.title, kind: workspaceDocuments.kind, status: workspaceDocuments.status }).from(workspaceDocuments).where(eq(workspaceDocuments.id, a.documentId)).get() ?? null)
      : null;
    // Newest first. Marking again keeps what was there before.
    const all = db.select().from(markings).where(eq(markings.attemptId, id)).orderBy(desc(markings.createdAt)).all();
    const marking = all[0] ?? null;
    const costs = db.select().from(aiUsage).where(eq(aiUsage.attemptId, id)).all();
    return {
      attempt: a,
      /** The AI is reading the handwriting at this moment. */
      reading: isBeingRead(id),
      question: { ...q, markSchemeMd: q.source === "official" ? null : q.markSchemeMd },
      /** Set when the question comes from a booklet: the name of its page in the app. */
      booklet: bookletOf(resource?.key)?.name ?? null,
      /** The paper or question set the answer was written in. */
      document,
      marking,
      earlierMarkings: all.slice(1).map((m) => ({ id: m.id, model: m.model, marksAwarded: m.marksAwarded, marksAvailable: m.marksAvailable, createdAt: m.createdAt })),
      /** Dollars the AI has cost for this answer. */
      costUsd: attemptCost(costs),
      ...tipsFor(db, q),
      mistakes: db.select().from(mistakes).where(eq(mistakes.attemptId, id)).all(),
    };
  });

  app.post("/api/attempts/:id/transcribe", async (req) => transcribeAttempt(db, ai, storage, params(req, idParam).id));

  app.post("/api/attempts/:id/transcription", async (req) => {
    const { id } = params(req, idParam);
    const input = body(
      req,
      z.object({
        lines: z.array(z.object({ part: z.string().max(40), text: z.string().max(5000) })).max(400),
        answers: z.array(z.object({ location: z.string().max(300), answer: z.string().max(2000) })).max(100).optional(),
      }),
    );
    if (!input.lines.some((l) => l.text.trim())) throw badRequest("The transcription is empty. If the page is blank, delete the attempt instead.");
    return confirmTranscription(db, id, input.lines, input.answers);
  });

  app.post("/api/attempts/:id/mark", async (req) => {
    const { id } = params(req, idParam);
    const { stronger } = body(req, z.object({ stronger: z.boolean().optional() }));
    try {
      return await markAttempt(db, ai, storage, id, { stronger });
    } catch (err) {
      if (err instanceof HttpError) throw err;
      throw new HttpError(502, `Marking failed: ${err instanceof Error ? err.message : String(err)}. Your answer is saved; try again.`, "marking_failed");
    }
  });

  app.delete("/api/attempts/:id", async (req) => {
    const { id } = params(req, idParam);
    const a = db.select().from(attempts).where(eq(attempts.id, id)).get();
    if (!a) throw notFound("Attempt");
    if (a.status === "marked") throw badRequest("Marked attempts are part of your history and cannot be deleted.");
    db.delete(attempts).where(eq(attempts.id, id)).run();
    return { ok: true };
  });
}

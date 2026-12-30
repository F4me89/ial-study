import { and, desc, eq, inArray, isNull, or } from "drizzle-orm";
import type { Db } from "../db/client";
import { attempts, files, inkStrokes, learningSessions, questions, resources, units, workspaceDocuments, workspacePages } from "../db/schema";
import { newId } from "../lib/ids";
import { badRequest, notFound } from "../lib/http";
import { getUnit } from "@shared/curriculum";
import { PAGE_SIZES } from "@shared/ink";
import { isBookletSource, WORKSPACE_MODES, type WorkspaceMode } from "@shared/constants";
import { pdfPageInfo, type FileStorage } from "./storage";
import { documentPages, documentStrokes } from "./ink";
import { logEvent } from "./events";
import { documentInSubject, documentSubject, requireSubject, scopeSubject } from "./subjectScope";
import { bookletOf } from "./questions";

// Handwriting workspace documents: a past paper, a set of questions, a booklet from another site (made
// in services/booklets.ts) or a free notebook.
// Pages are PDF pages (from any uploaded file), question pages (question text rendered by the
// app with space to write), or blank, lined and grid answer pages.

type PageInsert = typeof workspacePages.$inferInsert;

const pageInfoCache = new Map<string, Awaited<ReturnType<typeof pdfPageInfo>>>();

async function pagesOf(storage: FileStorage, fileId: string) {
  if (pageInfoCache.has(fileId)) return pageInfoCache.get(fileId)!;
  const f = await storage.read(fileId);
  if (!f) throw notFound("PDF file");
  const info = await pdfPageInfo(f.data);
  pageInfoCache.set(fileId, info);
  return info;
}

type PaperQuestion = typeof questions.$inferSelect;

/** What the extra pages of a unit's questions are when they are only for reading, for example "source booklet". */
const sourcesOf = (unitId: string | null) => (unitId ? getUnit(unitId)?.assessment.sources : undefined);

/** True when a question or its answer book is on a page. */
function questionsCover(q: PaperQuestion, page: number): boolean {
  return (
    (!sourcesOf(q.unitId) && q.answerPageStart != null && page >= q.answerPageStart && page <= (q.answerPageEnd ?? q.answerPageStart)) ||
    (q.pageStart != null && page >= q.pageStart && page <= (q.pageEnd ?? q.pageStart))
  );
}

/** The question printed on a page of a paper: its question pages first, then its answer book or its sources. */
function questionOnPage(paperQuestions: PaperQuestion[], page: number) {
  return (
    paperQuestions.find((x) => x.pageStart != null && x.pageEnd != null && page >= x.pageStart && page <= x.pageEnd) ??
    paperQuestions.find((x) => x.answerPageStart != null && page >= x.answerPageStart && page <= (x.answerPageEnd ?? x.answerPageStart))
  );
}

function checkMode(mode: string): WorkspaceMode {
  if (!(WORKSPACE_MODES as readonly string[]).includes(mode)) throw badRequest(`Unknown mode ${mode}`);
  return mode as WorkspaceMode;
}

/** The session a document belongs to. A session and its documents are about the same subject. */
function checkSession(db: Db, sessionId: string | null | undefined, unitIds: string[]) {
  if (!sessionId) return null;
  const s = db.select({ subjectId: learningSessions.subjectId }).from(learningSessions).where(eq(learningSessions.id, sessionId)).get();
  if (!s) throw notFound("Session");
  scopeSubject(db, { subjectId: s.subjectId, unitIds });
  return sessionId;
}

export async function createPaperDocument(
  db: Db,
  storage: FileStorage,
  input: { resourceId: string; mode: string; timeLimitSec?: number | null; sessionId?: string | null; title?: string },
) {
  const res = db.select().from(resources).where(eq(resources.id, input.resourceId)).get();
  if (!res) throw notFound("Paper");
  const f = db.select().from(files).where(eq(files.id, res.fileId)).get();
  if (!f || f.mime !== "application/pdf") throw badRequest("This resource is not a PDF.");
  const mode = checkMode(input.mode);
  const info = await pagesOf(storage, res.fileId);
  const paperQuestions = db.select().from(questions).where(and(eq(questions.resourceId, res.id), eq(questions.archived, false))).all();
  // The languages leave out the listening section, which comes before the first indexed question.
  const leftOut = res.catalogueKey && res.unitId && getUnit(res.unitId)?.assessment.leftOut;
  const firstPage = leftOut && paperQuestions.length ? Math.min(...paperQuestions.map((q) => q.pageStart ?? 1)) : 1;
  const id = newId();
  const now = new Date();
  db.$client.transaction(() => {
    db.insert(workspaceDocuments)
      .values({
        id,
        title: input.title?.trim() || res.title,
        kind: "paper",
        mode,
        resourceId: res.id,
        unitId: res.unitId,
        sessionId: checkSession(db, input.sessionId, res.unitId ? [res.unitId] : []),
        questionIds: paperQuestions.map((q) => q.id),
        timeLimitSec: input.timeLimitSec ?? null,
        startedAt: now,
        lastOpenedAt: now,
      })
      .run();
    info.forEach((p, i) => {
      if (p.page < firstPage) return;
      const q = questionOnPage(paperQuestions, p.page);
      db.insert(workspacePages)
        .values({ id: newId(), documentId: id, kind: "pdf", fileId: res.fileId, pdfPage: p.page, questionId: q?.id ?? null, label: `Page ${p.page}`, width: p.width, height: p.height, sortKey: (i + 1) * 1000 })
        .run();
    });
  })();
  logEvent(db, { type: "document.opened", sessionId: input.sessionId, unitId: res.unitId, refId: id, payload: { kind: "paper", mode } });
  return getDocumentBundle(db, id);
}

/**
 * A paper can be started before its questions are indexed. While the student is still working,
 * this links the document to the paper's current questions and maps each PDF page to the
 * question printed on it. Returns true when anything changed.
 */
export function refreshPaperQuestions(db: Db, documentId: string): boolean {
  const doc = db.select().from(workspaceDocuments).where(eq(workspaceDocuments.id, documentId)).get();
  if (!doc) throw notFound("Document");
  if (doc.kind !== "paper" || !doc.resourceId || doc.status !== "in_progress") return false;
  const paperQuestions = db
    .select()
    .from(questions)
    .where(and(eq(questions.resourceId, doc.resourceId), eq(questions.archived, false)))
    .all()
    .sort((a, b) => (a.pageStart ?? 0) - (b.pageStart ?? 0) || (a.questionNumber ?? "").localeCompare(b.questionNumber ?? "", undefined, { numeric: true }));
  const ids = paperQuestions.map((q) => q.id);
  const pages = db.select().from(workspacePages).where(and(eq(workspacePages.documentId, documentId), eq(workspacePages.kind, "pdf"))).all();
  const updates: { id: string; questionId: string | null }[] = [];
  for (const p of pages) {
    const q = p.pdfPage == null ? undefined : questionOnPage(paperQuestions, p.pdfPage);
    const questionId = q?.id ?? null;
    if (questionId !== p.questionId) updates.push({ id: p.id, questionId });
  }
  const sameIds = ids.length === doc.questionIds.length && ids.every((id, i) => id === doc.questionIds[i]);
  if (sameIds && !updates.length) return false;
  db.$client.transaction(() => {
    db.update(workspaceDocuments).set({ questionIds: ids, updatedAt: new Date() }).where(eq(workspaceDocuments.id, documentId)).run();
    for (const u of updates) db.update(workspacePages).set({ questionId: u.questionId }).where(eq(workspacePages.id, u.id)).run();
  })();
  return true;
}

export async function createQuestionSetDocument(
  db: Db,
  storage: FileStorage,
  input: { questionIds: string[]; mode: string; timeLimitSec?: number | null; sessionId?: string | null; title?: string },
) {
  if (!input.questionIds.length) throw badRequest("Choose at least one question.");
  if (input.questionIds.length > 60) throw badRequest("A question set can hold at most 60 questions.");
  const mode = checkMode(input.mode);
  const rows = db.select().from(questions).where(inArray(questions.id, input.questionIds)).all();
  const byId = new Map(rows.map((q) => [q.id, q]));
  const ordered = input.questionIds.map((qid) => byId.get(qid)).filter((q): q is NonNullable<typeof q> => Boolean(q));
  if (ordered.length !== input.questionIds.length) throw notFound("One or more questions");
  if (ordered.some((q) => isBookletSource(q.source))) throw badRequest("Booklet questions are answered in their booklet.");
  const unitIds = [...new Set(ordered.map((q) => q.unitId))];
  const subjectId = requireSubject(db, { unitIds });

  // Work out the pages before writing anything, so a broken PDF does not leave half a document.
  const pagePlan: Omit<PageInsert, "documentId" | "sortKey">[] = [];
  for (const q of ordered) {
    const resource = q.resourceId ? db.select().from(resources).where(eq(resources.id, q.resourceId)).get() : null;
    if (q.source === "official" && resource && q.pageStart != null) {
      const info = await pagesOf(storage, resource.fileId);
      const end = Math.min(q.pageEnd ?? q.pageStart, info.length);
      for (let p = q.pageStart; p <= end; p++) {
        const pi = info[p - 1];
        pagePlan.push({ id: newId(), kind: "pdf", fileId: resource.fileId, pdfPage: p, questionId: q.id, label: `Q${q.questionNumber ?? ""} p.${p}`, width: pi.width, height: pi.height });
      }
      if (q.answerPageStart != null) {
        // Decision Mathematics: the answers go in the printed answer book, which has the diagrams and tables to work on.
        // Other papers: the pages are only for reading, such as the poem in English Literature, so the answer still needs a page.
        const sources = sourcesOf(q.unitId);
        const last = Math.min(q.answerPageEnd ?? q.answerPageStart, info.length);
        for (let p = q.answerPageStart; p <= last; p++) {
          const pi = info[p - 1];
          pagePlan.push({ id: newId(), kind: "pdf", fileId: resource.fileId, pdfPage: p, questionId: q.id, label: `Q${q.questionNumber ?? ""} ${sources ?? "answer book"} p.${p}`, width: pi.width, height: pi.height });
        }
        if (!sources) continue;
      }
    } else {
      pagePlan.push({ id: newId(), kind: "question", questionId: q.id, label: q.title.slice(0, 80), width: PAGE_SIZES.A4.width, height: PAGE_SIZES.A4.height });
    }
    pagePlan.push({ id: newId(), kind: "lined", questionId: q.id, label: `Answer: ${q.questionNumber ? `Q${q.questionNumber}` : q.title.slice(0, 60)}`, width: PAGE_SIZES.A4.width, height: PAGE_SIZES.A4.height });
  }

  const id = newId();
  const now = new Date();
  db.$client.transaction(() => {
    db.insert(workspaceDocuments)
      .values({
        id,
        title: input.title?.trim() || (ordered.length === 1 ? ordered[0].title : `${ordered.length} questions`),
        kind: "questions",
        mode,
        unitId: unitIds.length === 1 ? unitIds[0] : null,
        sessionId: checkSession(db, input.sessionId, unitIds),
        questionIds: ordered.map((q) => q.id),
        timeLimitSec: input.timeLimitSec ?? null,
        startedAt: now,
        lastOpenedAt: now,
      })
      .run();
    pagePlan.forEach((p, i) => db.insert(workspacePages).values({ ...p, documentId: id, sortKey: (i + 1) * 1000 }).run());
  })();
  logEvent(db, { type: "document.opened", sessionId: input.sessionId, subjectId, unitId: unitIds.length === 1 ? unitIds[0] : null, refId: id, payload: { kind: "questions", mode, count: ordered.length } });
  return getDocumentBundle(db, id);
}

export function createNotebook(db: Db, input: { title: string; unitId?: string | null; sessionId?: string | null }) {
  if (input.unitId && !db.select({ id: units.id }).from(units).where(eq(units.id, input.unitId)).get()) throw notFound("Unit");
  const id = newId();
  db.$client.transaction(() => {
    db.insert(workspaceDocuments)
      .values({ id, title: input.title.trim() || "Notebook", kind: "notebook", mode: "practice", unitId: input.unitId ?? null, sessionId: checkSession(db, input.sessionId, input.unitId ? [input.unitId] : []) })
      .run();
    db.insert(workspacePages)
      .values({ id: newId(), documentId: id, kind: "lined", label: "Page 1", width: PAGE_SIZES.A4.width, height: PAGE_SIZES.A4.height, sortKey: 1000 })
      .run();
  })();
  return getDocumentBundle(db, id);
}

/** Answers handed in from a document, newest first. */
export function documentAttempts(db: Db, id: string, known?: typeof workspaceDocuments.$inferSelect) {
  const doc = known ?? db.select().from(workspaceDocuments).where(eq(workspaceDocuments.id, id)).get();
  if (!doc) throw notFound("Document");
  return db
    .select({ id: attempts.id, questionId: attempts.questionId, status: attempts.status, transcriptionStatus: attempts.transcriptionStatus, score: attempts.score, marksAwarded: attempts.marksAwarded, marksAvailable: attempts.marksAvailable, selfMark: attempts.selfMark, markedBy: attempts.markedBy, createdAt: attempts.createdAt })
    .from(attempts)
    // A booklet deleted and opened again keeps the marks given in its earlier document.
    .where(doc.kind === "booklet" && doc.questionIds.length ? or(eq(attempts.documentId, id), inArray(attempts.questionId, doc.questionIds)) : eq(attempts.documentId, id))
    .orderBy(desc(attempts.createdAt))
    .all();
}

export function getDocumentBundle(db: Db, id: string) {
  const doc = db.select().from(workspaceDocuments).where(eq(workspaceDocuments.id, id)).get();
  if (!doc) throw notFound("Document");
  const pages = documentPages(db, id);
  const strokes = documentStrokes(db, id).map((s) => ({
    id: s.id,
    pageId: s.pageId,
    tool: s.tool,
    color: s.color,
    width: s.width,
    points: s.points,
    createdAt: s.createdAt.getTime(),
  }));
  const qs = doc.questionIds.length ? db.select().from(questions).where(inArray(questions.id, doc.questionIds)).all() : [];
  const qById = new Map(qs.map((q) => [q.id, q]));
  const docAttempts = documentAttempts(db, id, doc);
  const resource = doc.resourceId ? db.select().from(resources).where(eq(resources.id, doc.resourceId)).get() : null;
  return {
    document: doc,
    pages,
    strokes,
    questions: doc.questionIds
      .map((qid) => qById.get(qid))
      .filter((q): q is NonNullable<typeof q> => Boolean(q))
      .map((q) => ({
        id: q.id,
        unitId: q.unitId,
        topicId: q.topicId,
        source: q.source,
        title: q.title,
        questionNumber: q.questionNumber,
        marks: q.marks,
        parts: q.parts,
        pageStart: q.pageStart,
        pageEnd: q.pageEnd,
        resourceId: q.resourceId,
        layout: q.layout,
        // Official question text is shown from the PDF page itself.
        contentMd: q.source === "official" ? null : q.contentMd,
        hasMarkScheme: Boolean(q.markSchemeMd || q.markSchemeResourceId),
      })),
    resource: resource ? { id: resource.id, title: resource.title, fileId: resource.fileId, isOfficial: resource.isOfficial, booklet: bookletOf(resource.catalogueKey)?.name ?? null } : null,
    attempts: docAttempts,
  };
}

export function listDocuments(db: Db, opts: { subjectId?: string | null; status?: string; sessionId?: string; resourceId?: string; limit?: number } = {}) {
  const docs = db
    .select()
    .from(workspaceDocuments)
    .where(
      and(
        opts.subjectId ? documentInSubject(db, opts.subjectId) : undefined,
        opts.status ? eq(workspaceDocuments.status, opts.status as "in_progress" | "submitted" | "marked") : undefined,
        opts.sessionId ? eq(workspaceDocuments.sessionId, opts.sessionId) : undefined,
        opts.resourceId ? eq(workspaceDocuments.resourceId, opts.resourceId) : undefined,
      ),
    )
    .orderBy(desc(workspaceDocuments.lastOpenedAt))
    .limit(Math.min(opts.limit ?? 30, 200))
    .all();
  // How far each one has got: questions answered, and the marks of the latest answer to each.
  const ids = docs.map((d) => d.id);
  const rows = ids.length
    ? db
        .select({ documentId: attempts.documentId, questionId: attempts.questionId, status: attempts.status, marksAwarded: attempts.marksAwarded, marksAvailable: attempts.marksAvailable })
        .from(attempts)
        .where(inArray(attempts.documentId, ids))
        .orderBy(desc(attempts.createdAt))
        .all()
    : [];
  const bookletIds = docs.flatMap((d) => (d.kind === "booklet" && d.resourceId ? [d.resourceId] : []));
  const booklets = bookletIds.length ? db.select({ id: resources.id, key: resources.catalogueKey }).from(resources).where(inArray(resources.id, bookletIds)).all() : [];
  const sourceOf = new Map(booklets.map((r) => [r.id, bookletOf(r.key)?.source ?? null]));
  return docs.map((d) => {
    const latest = new Map<string, (typeof rows)[number]>();
    for (const r of rows) if (r.documentId === d.id && !latest.has(r.questionId)) latest.set(r.questionId, r);
    const marked = [...latest.values()].filter((r) => r.status === "marked");
    return {
      ...d,
      /** The site a booklet comes from. null for every other document. */
      bookletSource: (d.resourceId && sourceOf.get(d.resourceId)) || null,
      answered: latest.size,
      marked: marked.length,
      marksAwarded: marked.reduce((n, r) => n + (r.marksAwarded ?? 0), 0),
      marksAvailable: marked.reduce((n, r) => n + (r.marksAvailable ?? 0), 0),
    };
  });
}

export function touchDocument(db: Db, id: string) {
  const r = db.update(workspaceDocuments).set({ lastOpenedAt: new Date() }).where(eq(workspaceDocuments.id, id)).run();
  if (!r.changes) throw notFound("Document");
}

export function renameDocument(db: Db, id: string, title: string) {
  const r = db.update(workspaceDocuments).set({ title: title.trim().slice(0, 200) || "Untitled", updatedAt: new Date() }).where(eq(workspaceDocuments.id, id)).run();
  if (!r.changes) throw notFound("Document");
}

/** Deleting a document keeps attempts and their marking (their document link is cleared). */
export function deleteDocument(db: Db, id: string) {
  const r = db.delete(workspaceDocuments).where(eq(workspaceDocuments.id, id)).run();
  if (!r.changes) throw notFound("Document");
}

export interface SubmissionAnswer {
  questionId: string;
  pageIds: string[];
  imageFileIds: string[];
  typedAnswer?: string | null;
}

/**
 * Submits answers for marking. Creates one attempt per answered question. Handwriting stays
 * in the document untouched; the page renderings are stored as files for recognition, so an
 * attempt keeps the answer as it was handed in even if the student writes more afterwards.
 * The document stays open: only finishDocument locks it.
 */
export function submitDocument(db: Db, documentId: string, input: { answers: SubmissionAnswer[]; timeSpentSec?: number | null; hintsUsed?: number; tutorAssisted?: boolean }) {
  const doc = db.select().from(workspaceDocuments).where(eq(workspaceDocuments.id, documentId)).get();
  if (!doc) throw notFound("Document");
  if (doc.kind === "booklet") throw badRequest("Booklet questions are marked one at a time.");
  if (!input.answers.length) throw badRequest("Nothing to submit: no answers were included.");
  const pageRows = db.select().from(workspacePages).where(eq(workspacePages.documentId, documentId)).all();
  const pageIds = new Set(pageRows.map((p) => p.id));
  const now = new Date();
  const created: string[] = [];
  db.$client.transaction(() => {
    for (const a of input.answers) {
      if (!doc.questionIds.includes(a.questionId)) throw badRequest(`Question ${a.questionId} is not part of this document.`);
      for (const p of a.pageIds) if (!pageIds.has(p)) throw badRequest(`Page ${p} is not part of this document.`);
      for (const f of a.imageFileIds) {
        if (!db.select({ id: files.id }).from(files).where(eq(files.id, f)).get()) throw badRequest(`Image ${f} was not uploaded.`);
      }
      const hasInk =
        a.pageIds.length > 0 &&
        Boolean(
          db
            .select({ id: inkStrokes.id })
            .from(inkStrokes)
            .where(and(inArray(inkStrokes.pageId, a.pageIds), isNull(inkStrokes.deletedAt)))
            .get(),
        );
      if (!hasInk && !a.typedAnswer?.trim()) continue;
      const q = db.select({ marks: questions.marks }).from(questions).where(eq(questions.id, a.questionId)).get()!;
      const id = newId();
      db.insert(attempts)
        .values({
          id,
          questionId: a.questionId,
          documentId,
          sessionId: doc.sessionId,
          mode: doc.mode,
          status: "submitted",
          typedAnswer: a.typedAnswer?.trim() || null,
          transcriptionStatus: hasInk ? "pending" : "none",
          imageFileIds: a.imageFileIds,
          pageIds: a.pageIds,
          hintsUsed: input.hintsUsed ?? 0,
          tutorAssisted: input.tutorAssisted ?? doc.mode === "tutor_assisted",
          startedAt: doc.startedAt,
          submittedAt: now,
          timeSpentSec: input.timeSpentSec ?? doc.timerElapsedSec,
          marksAvailable: q.marks,
          createdAt: now,
        })
        .run();
      created.push(id);
    }
    if (!created.length) throw badRequest("No answers found: write on the answer pages or type an answer before submitting.");
    db.update(workspaceDocuments).set({ updatedAt: now }).where(eq(workspaceDocuments.id, documentId)).run();
  })();
  logEvent(db, { type: "attempt.submitted", sessionId: doc.sessionId, subjectId: documentSubject(db, doc), unitId: doc.unitId, refId: documentId, payload: { attempts: created.length } });
  return created;
}

/** A finished document is "marked" once every answer handed in from it has a mark, "submitted" until then. */
function finishedStatus(db: Db, documentId: string): "submitted" | "marked" {
  const rows = db.select({ status: attempts.status }).from(attempts).where(eq(attempts.documentId, documentId)).all();
  return rows.length && rows.every((r) => r.status === "marked") ? "marked" : "submitted";
}

function documentForStatus(db: Db, documentId: string) {
  const doc = db.select().from(workspaceDocuments).where(eq(workspaceDocuments.id, documentId)).get();
  if (!doc) throw notFound("Document");
  if (doc.kind === "booklet") throw badRequest("A booklet stays open: its questions are marked one at a time.");
  if (doc.kind === "notebook") throw badRequest("A notebook stays open: it has nothing to submit.");
  return doc;
}

/** Locks a paper or question set, when the student taps "Finish". Nothing is submitted here. */
export function finishDocument(db: Db, documentId: string) {
  const doc = documentForStatus(db, documentId);
  if (doc.status === "in_progress") {
    const now = new Date();
    db.update(workspaceDocuments).set({ status: finishedStatus(db, documentId), submittedAt: now, updatedAt: now }).where(eq(workspaceDocuments.id, documentId)).run();
    logEvent(db, { type: "document.finished", sessionId: doc.sessionId, subjectId: documentSubject(db, doc), unitId: doc.unitId, refId: documentId, payload: { kind: doc.kind } });
  }
  return db.select().from(workspaceDocuments).where(eq(workspaceDocuments.id, documentId)).get()!;
}

/** Opens a finished paper again. Answers already handed in stay as they were, as attempts. */
export function reopenDocument(db: Db, documentId: string) {
  const doc = documentForStatus(db, documentId);
  if (doc.status !== "in_progress") {
    const now = new Date();
    db.update(workspaceDocuments).set({ status: "in_progress", submittedAt: null, lastOpenedAt: now, updatedAt: now }).where(eq(workspaceDocuments.id, documentId)).run();
    logEvent(db, { type: "document.reopened", sessionId: doc.sessionId, subjectId: documentSubject(db, doc), unitId: doc.unitId, refId: documentId, payload: { kind: doc.kind } });
  }
  return db.select().from(workspaceDocuments).where(eq(workspaceDocuments.id, documentId)).get()!;
}

/** After an answer is marked: a finished document moves to "marked". An open one stays open. */
export function refreshFinishedStatus(db: Db, documentId: string | null) {
  if (!documentId) return;
  const doc = db.select({ status: workspaceDocuments.status, kind: workspaceDocuments.kind }).from(workspaceDocuments).where(eq(workspaceDocuments.id, documentId)).get();
  if (!doc || doc.kind === "booklet" || doc.status === "in_progress") return;
  db.update(workspaceDocuments).set({ status: finishedStatus(db, documentId) }).where(eq(workspaceDocuments.id, documentId)).run();
}

/** Printed pages of an answer that also hold another question, with the numbers of those questions. */
export function sharedPages(db: Db, attempt: { questionId: string; pageIds: string[] }): { page: number; questionNumbers: string[] }[] {
  if (!attempt.pageIds.length) return [];
  const own = db.select({ resourceId: questions.resourceId }).from(questions).where(eq(questions.id, attempt.questionId)).get();
  if (!own?.resourceId) return [];
  const others = db.select().from(questions).where(and(eq(questions.resourceId, own.resourceId), eq(questions.archived, false))).all().filter((q) => q.id !== attempt.questionId);
  const pages = db.select({ kind: workspacePages.kind, pdfPage: workspacePages.pdfPage }).from(workspacePages).where(inArray(workspacePages.id, attempt.pageIds)).all();
  const out: { page: number; questionNumbers: string[] }[] = [];
  for (const p of pages) {
    if (p.kind !== "pdf" || p.pdfPage == null) continue;
    const on = others.filter((q) => questionsCover(q, p.pdfPage!)).map((q) => q.questionNumber ?? q.title);
    if (on.length) out.push({ page: p.pdfPage, questionNumbers: on.sort((a, b) => a.localeCompare(b, undefined, { numeric: true })) });
  }
  return out.sort((a, b) => a.page - b.page);
}

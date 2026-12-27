import { and, desc, eq, inArray, isNull, like, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { attempts, files, inkStrokes, questions, resources, topics, workspaceDocuments, workspacePages } from "../db/schema";
import { newId } from "../lib/ids";
import { badRequest, notFound } from "../lib/http";
import { BOOKLET_READER, difficultyFromStars, type BookletLayout, type BookletQuestion } from "@shared/booklet";
import { SELF_MARK_SCORES, type SelfMark } from "@shared/constants";
import { madBookletFor, madBookletKey, madBookletName, madBookletFromKey, madBookletTopic, madBookletUrl, type MadBooklet } from "@shared/madasmaths";
import { logEvent } from "./events";
import { recomputeUnit } from "./progress";
import type { FileStorage } from "./storage";

// MadAsMaths booklets. The PDF is downloaded to the student's own device when they open it. The
// app reads where each question, answer and worked solution is printed (src/shared/booklet.ts) and
// sends the positions here. A booklet has one workspace document, which stays open for good: its
// questions are answered and marked one at a time.

export function bookletFor(file: string): MadBooklet {
  const b = madBookletFor(file);
  if (!b) throw notFound("Booklet");
  return b;
}

const resourceOf = (db: Db, b: MadBooklet) => db.select().from(resources).where(eq(resources.catalogueKey, madBookletKey(b))).get();

const documentOf = (db: Db, resourceId: string) =>
  db
    .select()
    .from(workspaceDocuments)
    .where(and(eq(workspaceDocuments.resourceId, resourceId), eq(workspaceDocuments.kind, "booklet")))
    .orderBy(desc(workspaceDocuments.createdAt))
    .get();

export interface BookletDetail {
  file: string;
  name: string;
  title: string;
  mb: number;
  /** Its address on madasmaths.com. */
  url: string;
  fileId: string | null;
  size: number | null;
  unitId: string | null;
  topicId: string | null;
  /** The PDF is on this device. */
  stored: boolean;
  /** The questions have been found, and neither the PDF nor the way it is read has changed since. */
  ready: boolean;
  documentId: string | null;
  questions: { id: string; number: string; section: string | null; stars: string | null; page: number; latest: LatestAttempt | null }[];
}

/** The state of a booklet on this device, with its questions and the latest mark for each. */
export async function bookletDetail(db: Db, storage: FileStorage, file: string): Promise<BookletDetail> {
  const b = bookletFor(file);
  const base = { file: b.file, name: madBookletName(b), title: b.title, mb: b.mb, url: madBookletUrl(b) };
  const res = resourceOf(db, b);
  if (!res) return { ...base, fileId: null, size: null, topicId: null, unitId: null, stored: false, ready: false, documentId: null, questions: [] };
  const doc = documentOf(db, res.id);
  const rows = db
    .select()
    .from(questions)
    .where(and(eq(questions.resourceId, res.id), eq(questions.archived, false)))
    .all();
  const latest = latestAttempts(db, res.id);
  return {
    ...base,
    fileId: res.fileId,
    size: storage.get(res.fileId)?.size ?? null,
    topicId: rows[0]?.topicId ?? null,
    unitId: res.unitId,
    stored: await storage.isStored(res.fileId),
    ready: Boolean(doc && rows.length && res.indexingStatus === "done" && res.indexingModel === BOOKLET_READER),
    documentId: doc?.id ?? null,
    questions: rows
      .sort((x, y) => (x.layout?.order ?? 0) - (y.layout?.order ?? 0))
      .map((q) => ({
        id: q.id,
        number: q.questionNumber ?? "",
        section: q.layout?.section ?? null,
        stars: q.layout?.stars ?? null,
        page: q.pageStart ?? 1,
        latest: latest.get(q.id) ?? null,
      })),
  };
}

type LatestAttempt = ReturnType<typeof attemptRows>[number];

const latestAttempts = (db: Db, resourceId: string) => new Map(attemptRows(db, resourceId).map((r) => [r.questionId, r]));

/** Every attempt at the booklet's questions, oldest first. */
function attemptRows(db: Db, resourceId: string) {
  return db
    .select({
      id: attempts.id,
      questionId: attempts.questionId,
      status: attempts.status,
      score: attempts.score,
      selfMark: attempts.selfMark,
      markedBy: attempts.markedBy,
      marksAwarded: attempts.marksAwarded,
      marksAvailable: attempts.marksAvailable,
    })
    .from(attempts)
    .innerJoin(questions, eq(questions.id, attempts.questionId))
    .where(eq(questions.resourceId, resourceId))
    .orderBy(attempts.createdAt)
    .all();
}

/** Booklets opened on this device, for showing progress beside the links. */
export function listBooklets(db: Db) {
  return db
    .select({
      key: resources.catalogueKey,
      storagePath: files.storagePath,
      size: files.size,
      questions: sql<number>`(select count(*) from questions q where q.resource_id = ${resources.id} and q.archived = 0)`,
      marked: sql<number>`(select count(distinct a.question_id) from attempts a join questions q on q.id = a.question_id where q.resource_id = ${resources.id} and q.archived = 0 and a.status = 'marked')`,
    })
    .from(resources)
    .innerJoin(files, eq(files.id, resources.fileId))
    .where(like(resources.catalogueKey, "madasmaths:%"))
    .all()
    .flatMap((r) => {
      const b = madBookletFromKey(r.key);
      return b ? [{ file: b.file, stored: Boolean(r.storagePath), size: r.size, questions: r.questions, marked: r.marked }] : [];
    });
}

/** Records the PDF for a booklet: the first copy, or a newer one than the questions were read from. */
function attachFile(db: Db, b: MadBooklet, fileId: string, topicId: string | null) {
  const res = resourceOf(db, b);
  if (res) {
    if (res.fileId !== fileId) db.update(resources).set({ fileId, indexingStatus: "none", updatedAt: new Date() }).where(eq(resources.id, res.id)).run();
    return;
  }
  const topic = madBookletTopic(b, topicId);
  db.insert(resources)
    .values({ id: newId(), kind: "booklet", unitId: topic.split(":")[0], title: b.title, isOfficial: false, fileId, catalogueKey: madBookletKey(b), notes: topic })
    .run();
}

/** Makes sure the booklet's PDF is on this device. Downloads it the first time. */
export async function downloadBooklet(db: Db, storage: FileStorage, file: string, topicId: string | null) {
  const b = bookletFor(file);
  const res = resourceOf(db, b);
  if (res) {
    if (!(await storage.isStored(res.fileId))) await storage.download(res.fileId);
  } else {
    const f = await storage.saveFrom(madBookletUrl(b), `${madBookletName(b)}.pdf`);
    attachFile(db, b, f.id, topicId);
  }
  return bookletDetail(db, storage, file);
}

/** The student's own copy, saved from madasmaths.com, for when the app cannot download it. */
export async function uploadBooklet(db: Db, storage: FileStorage, file: string, data: Buffer, topicId: string | null) {
  const b = bookletFor(file);
  const f = await storage.keep(data, madBookletUrl(b), `${madBookletName(b)}.pdf`);
  attachFile(db, b, f.id, topicId);
  return bookletDetail(db, storage, file);
}

/** Frees the space the PDF takes. Questions, handwriting and marks stay, and it downloads again when opened. */
export async function removeBooklet(db: Db, storage: FileStorage, file: string) {
  const res = resourceOf(db, bookletFor(file));
  if (!res) throw notFound("Booklet");
  await storage.forget(res.fileId);
  return bookletDetail(db, storage, file);
}

export interface BookletIndex {
  fileId: string;
  pages: { width: number; height: number }[];
  questions: BookletQuestion[];
}

/**
 * Saves where the questions are printed and opens the booklet's workspace document. Running it
 * again (a newer PDF, or a better reader) keeps the ids of questions already known, so answers
 * and marks stay with them.
 */
export async function saveBookletIndex(db: Db, storage: FileStorage, file: string, index: BookletIndex) {
  const b = bookletFor(file);
  const res = resourceOf(db, b);
  if (!res) throw notFound("Booklet");
  if (res.fileId !== index.fileId) throw badRequest("The booklet has changed since it was read. Open it again.");
  if (!index.questions.length) {
    db.update(resources).set({ indexingStatus: "failed", indexingError: "No questions were found in this PDF.", updatedAt: new Date() }).where(eq(resources.id, res.id)).run();
    throw badRequest(`No questions were found in this PDF. Check that it is ${b.title} from madasmaths.com.`);
  }
  for (const q of index.questions)
    for (const p of [...q.parts, ...q.answers, ...q.solutions, ...q.covers]) if (p.page > index.pages.length) throw badRequest(`Question ${q.number} is on page ${p.page}, but the PDF has ${index.pages.length} pages.`);

  // The topic was chosen when the booklet was first opened. It decides what the marks count towards.
  const topicId = [res.notes, b.topics[0]].find((t) => t && db.select({ id: topics.id }).from(topics).where(and(eq(topics.id, t), eq(topics.unitId, res.unitId!))).get()) ?? null;
  const now = new Date();
  const known = db.select().from(questions).where(eq(questions.resourceId, res.id)).all();
  const left = new Set(known);
  const match = (q: BookletQuestion) => {
    const same = [...left].filter((k) => k.questionNumber === q.number);
    const close = (k: (typeof known)[number]) => Math.abs((k.layout?.parts[0]?.top ?? 0) - q.parts[0].top);
    const here = same.filter((k) => k.pageStart === q.parts[0].page).sort((x, y) => close(x) - close(y));
    // Printed numbers can repeat, so a question that moved is matched only when its number is unique.
    return here[0] ?? (same.length === 1 && index.questions.filter((x) => x.number === q.number).length === 1 ? same[0] : undefined);
  };
  const ids: string[] = [];
  let documentId = documentOf(db, res.id)?.id ?? null;
  const isNew = !documentId;

  db.$client.transaction(() => {
    index.questions.forEach((q, order) => {
      const { number, ...where } = q;
      const old = match(q);
      if (old) left.delete(old);
      // Pictures kept for the AI belong to the old positions, so they are taken again when needed.
      const layout: BookletLayout = { ...where, order, ...(old?.layout?.marksEstimated ? { marksEstimated: true } : {}) };
      const values = { questionNumber: number, pageStart: q.parts[0].page, pageEnd: q.parts[q.parts.length - 1].page, title: `${b.title} Q${number}`.slice(0, 300), difficulty: difficultyFromStars(q.stars) ?? 3, layout, archived: false };
      if (old) db.update(questions).set(values).where(eq(questions.id, old.id)).run();
      const id = old?.id ?? newId();
      if (!old) db.insert(questions).values({ id, unitId: res.unitId!, topicId, source: "madasmaths", resourceId: res.id, marks: 0, ...values }).run();
      ids.push(id);
    });
    for (const k of left) {
      const used =
        db.select({ id: attempts.id }).from(attempts).where(eq(attempts.questionId, k.id)).get() ?? db.select({ id: workspacePages.id }).from(workspacePages).where(eq(workspacePages.questionId, k.id)).get();
      if (used) db.update(questions).set({ archived: true }).where(eq(questions.id, k.id)).run();
      else db.delete(questions).where(eq(questions.id, k.id)).run();
    }

    if (!documentId) {
      documentId = newId();
      db.insert(workspaceDocuments)
        .values({ id: documentId, title: b.title, kind: "booklet", mode: "practice", resourceId: res.id, unitId: res.unitId, questionIds: ids, startedAt: now, lastOpenedAt: now })
        .run();
    } else db.update(workspaceDocuments).set({ questionIds: ids, updatedAt: now }).where(eq(workspaceDocuments.id, documentId)).run();

    const pdfPages = new Map(
      db
        .select()
        .from(workspacePages)
        .where(and(eq(workspacePages.documentId, documentId), eq(workspacePages.kind, "pdf")))
        .all()
        .map((p) => [p.pdfPage, p]),
    );
    index.pages.forEach((size, i) => {
      const old = pdfPages.get(i + 1);
      pdfPages.delete(i + 1);
      const values = { fileId: res.fileId, width: size.width, height: size.height, deletedAt: null };
      if (old) db.update(workspacePages).set(values).where(eq(workspacePages.id, old.id)).run();
      else
        db.insert(workspacePages)
          .values({ id: newId(), documentId: documentId!, kind: "pdf", pdfPage: i + 1, label: `Page ${i + 1}`, sortKey: (i + 1) * 1000, ...values })
          .run();
    });
    for (const p of pdfPages.values()) db.update(workspacePages).set({ deletedAt: now }).where(eq(workspacePages.id, p.id)).run();

    db.update(files).set({ pageCount: index.pages.length }).where(eq(files.id, res.fileId)).run();
    db.update(resources).set({ indexingStatus: "done", indexingModel: BOOKLET_READER, indexingError: null, updatedAt: now }).where(eq(resources.id, res.id)).run();
  })();
  if (isNew) logEvent(db, { type: "document.opened", unitId: res.unitId, topicId, refId: documentId, payload: { kind: "booklet", title: b.title } });
  return bookletDetail(db, storage, file);
}

export interface BookletAnswer {
  questionId: string;
  pageIds: string[];
  imageFileIds: string[];
  typedAnswer?: string | null;
  /** Pictures of the printed question and of its answers and solution, for the AI to mark against. */
  questionImageIds?: string[];
  solutionImageIds?: string[];
  selfMark?: SelfMark;
}

/** Records an answer to one question. The booklet stays open: only this question gets an attempt. */
export function answerBookletQuestion(db: Db, documentId: string, input: BookletAnswer, help: { tutorAssisted: boolean }) {
  const doc = db.select().from(workspaceDocuments).where(eq(workspaceDocuments.id, documentId)).get();
  if (!doc) throw notFound("Document");
  if (doc.kind !== "booklet") throw badRequest("Only booklet questions are answered one at a time.");
  const q = db.select().from(questions).where(eq(questions.id, input.questionId)).get();
  if (!q || !doc.questionIds.includes(q.id)) throw badRequest("That question is not part of this booklet.");
  const pageIds = new Set(
    db
      .select({ id: workspacePages.id })
      .from(workspacePages)
      .where(eq(workspacePages.documentId, documentId))
      .all()
      .map((p) => p.id),
  );
  for (const p of input.pageIds) if (!pageIds.has(p)) throw badRequest(`Page ${p} is not part of this document.`);
  checkImages(db, [...input.imageFileIds, ...(input.questionImageIds ?? []), ...(input.solutionImageIds ?? [])]);
  const typed = input.typedAnswer?.trim() || null;
  const hasInk =
    input.imageFileIds.length > 0 &&
    input.pageIds.length > 0 &&
    Boolean(
      db
        .select({ id: inkStrokes.id })
        .from(inkStrokes)
        .where(and(inArray(inkStrokes.pageId, input.pageIds), isNull(inkStrokes.deletedAt)))
        .get(),
    );
  // Marking yourself needs no writing in the app: the working may be on paper.
  if (!hasInk && !typed && !input.selfMark) throw badRequest("There is no answer to mark yet: write your working or type it first.");
  const id = newId();
  const now = new Date();
  db.$client.transaction(() => {
    keepImages(db, q, input);
    db.insert(attempts)
      .values({
        id,
        questionId: q.id,
        documentId,
        sessionId: doc.sessionId,
        mode: "practice",
        status: "submitted",
        typedAnswer: typed,
        transcriptionStatus: "none",
        imageFileIds: hasInk ? input.imageFileIds : [],
        pageIds: hasInk ? input.pageIds : [],
        tutorAssisted: help.tutorAssisted,
        startedAt: now,
        submittedAt: now,
        marksAvailable: q.marks || null,
        createdAt: now,
      })
      .run();
  })();
  logEvent(db, { type: "attempt.submitted", unitId: q.unitId, topicId: q.topicId, refId: id, payload: { booklet: true } });
  if (input.selfMark) selfMarkAttempt(db, id, input.selfMark);
  return db.select().from(attempts).where(eq(attempts.id, id)).get()!;
}

function checkImages(db: Db, ids: string[]) {
  for (const f of ids) if (!db.select({ id: files.id }).from(files).where(eq(files.id, f)).get()) throw badRequest(`Image ${f} was not uploaded.`);
}

type QuestionRow = typeof questions.$inferSelect;

function keepImages(db: Db, q: QuestionRow, input: { questionImageIds?: string[]; solutionImageIds?: string[] }) {
  if (!q.layout || (!input.questionImageIds && !input.solutionImageIds)) return;
  const layout: BookletLayout = { ...q.layout, questionImages: input.questionImageIds ?? q.layout.questionImages, solutionImages: input.solutionImageIds ?? q.layout.solutionImages };
  db.update(questions).set({ layout }).where(eq(questions.id, q.id)).run();
}

/** Saves the pictures the AI needs, for an attempt that was first marked by the student alone. */
export function saveQuestionImages(db: Db, questionId: string, input: { questionImageIds: string[]; solutionImageIds: string[] }) {
  const q = db.select().from(questions).where(eq(questions.id, questionId)).get();
  if (!q) throw notFound("Question");
  if (q.source !== "madasmaths") throw badRequest("Only booklet questions keep pictures.");
  checkImages(db, [...input.questionImageIds, ...input.solutionImageIds]);
  keepImages(db, q, input);
}

/** The student's own verdict on an answer. It replaces the score, and any AI marking stays readable. */
export function selfMarkAttempt(db: Db, attemptId: string, mark: SelfMark) {
  const a = db.select().from(attempts).where(eq(attempts.id, attemptId)).get();
  if (!a) throw notFound("Attempt");
  const q = db.select().from(questions).where(eq(questions.id, a.questionId)).get()!;
  if (q.source !== "madasmaths") throw badRequest("You can mark your own answers to booklet questions only.");
  const score = SELF_MARK_SCORES[mark];
  db.update(attempts).set({ selfMark: mark, markedBy: "student", score, status: "marked", error: null }).where(eq(attempts.id, attemptId)).run();
  logEvent(db, { type: "attempt.marked", sessionId: a.sessionId, unitId: q.unitId, topicId: q.topicId, refId: a.id, payload: { score, by: "student" } });
  recomputeUnit(db, q.unitId);
  return db.select().from(attempts).where(eq(attempts.id, attemptId)).get()!;
}

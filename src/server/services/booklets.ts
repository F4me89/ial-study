import { and, desc, eq, inArray, isNull, like, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { attempts, files, inkStrokes, questions, resources, topics, workspaceDocuments, workspacePages } from "../db/schema";
import { newId } from "../lib/ids";
import { badRequest, notFound } from "../lib/http";
import { BOOKLET_READER, difficultyFromStars, type BookletLayout, type BookletQuestion } from "@shared/booklet";
import { isBookletSource, SELF_MARK_SCORES, type BookletSource, type SelfMark } from "@shared/constants";
import { madBookletFor, madBookletKey, madBookletName, madBookletFromKey, madBookletTopic, madBookletUrl, type MadBooklet } from "@shared/madasmaths";
import { pdfsOf, topicalKey, topicIdsOf, type TopicalPdf, type TopicalSet } from "@shared/topical/sets";
import { logEvent } from "./events";
import { expandTopicIds } from "./flashcards";
import { recomputeUnit } from "./progress";
import type { FileStorage } from "./storage";
import { recognisePdf, setMegabytes, topicalIndex } from "./topical";

// Booklets are printed questions from another site, which the student answers and marks here one at a
// time. There are two kinds. A MadAsMaths booklet is one PDF, and the app reads where each question,
// answer and worked solution is printed when it is opened (src/shared/booklet.ts), then sends the
// positions here. A set of questions by topic is a question paper and a mark scheme, or one PDF with the
// mark scheme at the back, and the app knows beforehand where everything is printed (src/shared/topical). The PDFs are downloaded to the student's
// own device when they open one. A booklet has one workspace document, which stays open for good.

interface Known {
  /** What the API calls it by: its path on madasmaths.com, or the name of a set. */
  file: string;
  /** Its name in the address of its page. */
  name: string;
  key: string;
  title: string;
  mb: number;
  url: string;
}
type MadOne = Known & { source: "madasmaths"; mad: MadBooklet };
type TopicalOne = Known & { source: "topical"; set: TopicalSet; base: string; version: string };
type Booklet = MadOne | TopicalOne;

async function bookletFor(file: string): Promise<Booklet> {
  const mad = madBookletFor(file);
  if (mad) return { source: "madasmaths", mad, file, name: madBookletName(mad), key: madBookletKey(mad), title: mad.title, mb: mad.mb, url: madBookletUrl(mad) };
  const { base, version, sets } = await topicalIndex();
  const set = sets.find((s) => s.name === file);
  if (!set) throw notFound("Booklet");
  return { source: "topical", set, base, version, file, name: set.name, key: topicalKey(set), title: set.title, mb: setMegabytes(set), url: base + set.paper.path };
}

type ResourceRow = typeof resources.$inferSelect;

const resourceOf = (db: Db, b: Booklet) => db.select().from(resources).where(eq(resources.catalogueKey, b.key)).get();

const documentOf = (db: Db, resourceId: string) =>
  db
    .select()
    .from(workspaceDocuments)
    .where(and(eq(workspaceDocuments.resourceId, resourceId), eq(workspaceDocuments.kind, "booklet")))
    .orderBy(desc(workspaceDocuments.createdAt))
    .get();

export interface BookletDetail {
  source: BookletSource;
  file: string;
  name: string;
  title: string;
  mb: number;
  /** The address of the booklet, or of the set's question paper, on its own site. */
  url: string;
  /** Its PDFs, with their addresses. A set has two, or one with the mark scheme at the back. */
  pdfs: { name: "PDF" | "question paper" | "mark scheme"; url: string; stored: boolean }[];
  fileId: string | null;
  size: number | null;
  unitId: string | null;
  topicId: string | null;
  /** Every PDF is on this device. */
  stored: boolean;
  /** The questions have been found, and neither the PDF nor the way it is read has changed since. */
  ready: boolean;
  /** A PDF of the set is not the copy its questions were found in. */
  changed: boolean;
  documentId: string | null;
  /** The numbers of printed questions that the app leaves out of a set. */
  skipped: number[];
  questions: {
    id: string;
    number: string;
    section: string | null;
    stars: string | null;
    /** The printed total. null when the booklet prints none. */
    marks: number | null;
    page: number;
    /** It is on the topic the booklet was opened from, or on one below it. */
    here: boolean;
    latest: LatestAttempt | null;
  }[];
}

/** The state of a booklet on this device, with its questions and the latest mark for each. */
export async function bookletDetail(db: Db, storage: FileStorage, file: string, topicId: string | null = null): Promise<BookletDetail> {
  const b = await bookletFor(file);
  const res = resourceOf(db, b);
  const rows = res
    ? db
        .select()
        .from(questions)
        .where(and(eq(questions.resourceId, res.id), eq(questions.archived, false)))
        .all()
    : [];
  const doc = res && documentOf(db, res.id);
  const latest = res ? latestAttempts(db, res.id) : new Map<string, LatestAttempt>();
  const kept = pdfIds(b, res).map((id) => storage.get(id));
  const urls = b.source === "topical" ? pdfsOf(b.set).map((p) => b.base + p.path) : [b.url];
  const pdfs: BookletDetail["pdfs"] = await Promise.all(
    urls.map(async (url, i) => {
      const id = kept[i]?.id;
      return { name: urls.length === 1 ? "PDF" : i ? "mark scheme" : "question paper", url, stored: Boolean(id && (await storage.isStored(id))) };
    }),
  );
  // A set covers more than the topic it was opened from. A MadAsMaths booklet is filed under one topic as a whole.
  const scope = b.source === "topical" && topicId ? new Set(expandTopicIds(db, [topicId])) : null;
  return {
    source: b.source,
    file: b.file,
    name: b.name,
    title: b.title,
    mb: b.mb,
    url: b.url,
    pdfs,
    fileId: res?.fileId ?? null,
    size: res ? kept.reduce((n, f) => n + (f?.size ?? 0), 0) : null,
    topicId: b.source === "topical" ? topicId : (rows[0]?.topicId ?? null),
    unitId: b.source === "topical" ? b.set.unit : (res?.unitId ?? null),
    stored: pdfs.every((p) => p.stored),
    ready: Boolean(res && doc && rows.length && res.indexingStatus === "done" && res.indexingModel === readerOf(b)),
    changed: b.source === "topical" && pdfsOf(b.set).some((p, i) => pdfs[i]!.stored && kept[i]?.size !== p.bytes),
    documentId: doc?.id ?? null,
    skipped: (b.source === "topical" && b.set.skipped) || [],
    questions: rows
      .sort((x, y) => (x.layout?.order ?? 0) - (y.layout?.order ?? 0))
      .map((q) => ({
        id: q.id,
        number: q.questionNumber ?? "",
        section: q.layout?.section ?? null,
        stars: q.layout?.stars ?? null,
        marks: q.layout?.marksEstimated ? null : q.marks || null,
        page: q.pageStart ?? 1,
        here: !scope || [q.topicId, ...q.extraTopicIds].some((t) => t !== null && scope.has(t)),
        latest: latest.get(q.id) ?? null,
      })),
  };
}

/** What the questions were found with. When it changes, they are found again. */
const readerOf = (b: Booklet) => (b.source === "topical" ? b.version : BOOKLET_READER);

/** The PDFs of a booklet: one, known once it is opened, or those of a set. */
const pdfIds = (b: Booklet, res: ResourceRow | undefined) => (b.source === "topical" ? pdfsOf(b.set).map((p) => p.sha256) : res ? [res.fileId] : []);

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

/** MadAsMaths booklets opened on this device, for showing progress beside the links. */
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

/** Records the PDF for a booklet: the first copy, or a newer one than the questions were found in. */
function attachFile(db: Db, b: Booklet, fileId: string, topicId: string | null): ResourceRow {
  const res = resourceOf(db, b);
  if (res) {
    if (res.fileId !== fileId) db.update(resources).set({ fileId, indexingStatus: "none", updatedAt: new Date() }).where(eq(resources.id, res.id)).run();
  } else {
    const topic = b.source === "madasmaths" ? madBookletTopic(b.mad, topicId) : null;
    const unitId = b.source === "madasmaths" ? topic!.split(":")[0] : b.set.unit;
    db.insert(resources).values({ id: newId(), kind: "booklet", unitId, title: b.title, isOfficial: false, fileId, catalogueKey: b.key, notes: topic }).run();
  }
  return resourceOf(db, b)!;
}

/** Records the PDFs of a set. Their contents are known, so this comes before the download. */
function attachSet(db: Db, b: TopicalOne): ResourceRow {
  const add = (pdf: TopicalPdf, sourceUrl: string, originalName: string) => {
    db.insert(files).values({ id: pdf.sha256, mime: "application/pdf", size: pdf.bytes, originalName, storagePath: "", pageCount: pdf.pages, sourceUrl }).onConflictDoNothing().run();
    // The student may have uploaded the same PDF before.
    db.update(files).set({ sourceUrl }).where(and(eq(files.id, pdf.sha256), isNull(files.sourceUrl))).run();
  };
  add(b.set.paper, b.url, `${b.name}.pdf`);
  if (b.set.scheme) add(b.set.scheme, b.base + b.set.scheme.path, `${b.name}-mark-scheme.pdf`);
  return attachFile(db, b, b.set.paper.sha256, null);
}

/** Makes sure the booklet's PDFs are on this device. Downloads them the first time. */
export async function downloadBooklet(db: Db, storage: FileStorage, file: string, topicId: string | null) {
  const b = await bookletFor(file);
  if (b.source === "topical") {
    const res = attachSet(db, b);
    // When one of the two fails, the other is kept, and the next try fetches only what is missing.
    const tries = await Promise.allSettled(pdfIds(b, res).map(async (id) => (await storage.isStored(id)) || storage.download(id)));
    const failed = tries.find((t) => t.status === "rejected");
    if (failed) throw failed.reason;
    openSet(db, b, res);
    return bookletDetail(db, storage, file, topicId);
  }
  const res = resourceOf(db, b);
  if (res) {
    if (!(await storage.isStored(res.fileId))) await storage.download(res.fileId);
  } else {
    const f = await storage.saveFrom(b.url, `${b.name}.pdf`);
    attachFile(db, b, f.id, topicId);
  }
  return bookletDetail(db, storage, file);
}

/** The student's own copy, saved from the booklet's site, for when the app cannot download it. */
export async function uploadBooklet(db: Db, storage: FileStorage, file: string, pdf: { data: Buffer; filename: string }, topicId: string | null) {
  const b = await bookletFor(file);
  if (b.source === "topical") {
    const res = attachSet(db, b);
    await storage.attach(await recognisePdf(b.set, pdf.data, pdf.filename), pdf.data);
    const detail = await bookletDetail(db, storage, file, topicId);
    if (!detail.stored) return detail;
    openSet(db, b, res);
    return bookletDetail(db, storage, file, topicId);
  }
  const f = await storage.keep(pdf.data, b.url, `${b.name}.pdf`);
  attachFile(db, b, f.id, topicId);
  return bookletDetail(db, storage, file);
}

/** Frees the space the PDFs take. Questions, handwriting and marks stay, and it downloads again when opened. */
export async function removeBooklet(db: Db, storage: FileStorage, file: string, topicId: string | null) {
  const b = await bookletFor(file);
  const res = resourceOf(db, b);
  if (!res) throw notFound("Booklet");
  for (const id of pdfIds(b, res)) await storage.forget(id);
  return bookletDetail(db, storage, file, topicId);
}

export interface BookletIndex {
  fileId: string;
  pages: { width: number; height: number }[];
  questions: BookletQuestion[];
}

/** Saves where the app found the questions of a MadAsMaths booklet, and opens the booklet. */
export async function saveBookletIndex(db: Db, storage: FileStorage, file: string, index: BookletIndex) {
  const b = await bookletFor(file);
  if (b.source !== "madasmaths") throw badRequest("The app already knows where the questions of this set are.");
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
  const topicId = [res.notes, b.mad.topics[0]].find((t) => t && db.select({ id: topics.id }).from(topics).where(and(eq(topics.id, t), eq(topics.unitId, res.unitId!))).get()) ?? null;
  openBooklet(db, b, res, index.pages, index.questions, topicId);
  return bookletDetail(db, storage, file);
}

/** Opens a set whose PDFs are here. Does nothing when it is open and the app's index has not changed since. */
function openSet(db: Db, b: TopicalOne, res: ResourceRow) {
  if (res.indexingStatus === "done" && res.indexingModel === b.version && documentOf(db, res.id)) return;
  const { paper, scheme = paper, ends: [last, schemeTop] = [paper.pages] } = b.set;
  // With both in one PDF, the document ends where the questions do. The mark scheme shows when an answer is marked.
  const pages = Array.from({ length: last }, () => ({ width: paper.width, height: paper.height }));
  const list = b.set.questions.map((q): Entry => {
    const [topicId, ...extraTopicIds] = topicIdsOf(b.set, q);
    const [x0, x1] = q.x ?? [0, scheme.width];
    return {
      number: String(q.n),
      stars: null,
      section: null,
      parts: q.at.map(([page, top, bottom]) => ({ page, top, bottom })),
      answers: [],
      solutions: q.answer.map(([page, y0, y1]) => ({ page, x0, x1, y0, y1 })),
      covers: [],
      solutionFileId: scheme.sha256,
      // A set can hold questions on another unit's topics. Each counts towards its own unit.
      filed: { unitId: topicId!.split(":")[0]!, topicId: topicId!, extraTopicIds, marks: q.marks },
    };
  });
  if (schemeTop !== undefined) list.at(-1)!.covers = [{ page: last, x0: 0, y0: schemeTop, x1: paper.width, y1: paper.height }];
  openBooklet(db, b, res, pages, list, null);
}

/** A question to save. In a set, its marks are printed and the app knows its topics. */
type Entry = BookletQuestion & Pick<BookletLayout, "solutionFileId"> & { filed?: Pick<QuestionRow, "unitId" | "topicId" | "extraTopicIds" | "marks"> };

/**
 * Saves the questions and opens the booklet's workspace document. Running it again (a newer PDF, a
 * better reader or a newer index) keeps the ids of questions already known, so answers and marks
 * stay with them.
 */
function openBooklet(db: Db, b: Booklet, res: ResourceRow, pages: BookletIndex["pages"], list: Entry[], topicId: string | null) {
  const now = new Date();
  const known = db.select().from(questions).where(eq(questions.resourceId, res.id)).all();
  const left = new Set(known);
  const match = (q: BookletQuestion) => {
    const same = [...left].filter((k) => k.questionNumber === q.number);
    const close = (k: (typeof known)[number]) => Math.abs((k.layout?.parts[0]?.top ?? 0) - q.parts[0].top);
    const here = same.filter((k) => k.pageStart === q.parts[0].page).sort((x, y) => close(x) - close(y));
    // Printed numbers can repeat, so a question that moved is matched only when its number is unique.
    return here[0] ?? (same.length === 1 && list.filter((x) => x.number === q.number).length === 1 ? same[0] : undefined);
  };
  const ids: string[] = [];
  let documentId = documentOf(db, res.id)?.id ?? null;
  const isNew = !documentId;

  db.$client.transaction(() => {
    list.forEach((q, order) => {
      const { number, filed, ...where } = q;
      const old = match(q);
      if (old) left.delete(old);
      // Pictures kept for the AI belong to the old positions, so they are taken again when needed.
      const layout: BookletLayout = { ...where, order, ...(old?.layout?.marksEstimated ? { marksEstimated: true } : {}) };
      const values = { questionNumber: number, pageStart: q.parts[0].page, pageEnd: q.parts[q.parts.length - 1].page, title: `${b.title} Q${number}`.slice(0, 300), difficulty: difficultyFromStars(q.stars) ?? 3, layout, archived: false, ...filed };
      if (old) db.update(questions).set(values).where(eq(questions.id, old.id)).run();
      const id = old?.id ?? newId();
      if (!old) db.insert(questions).values({ id, unitId: res.unitId!, topicId, source: b.source, resourceId: res.id, marks: 0, ...values }).run();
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
    pages.forEach((size, i) => {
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

    db.update(files).set({ pageCount: b.source === "topical" ? b.set.paper.pages : pages.length }).where(eq(files.id, res.fileId)).run();
    db.update(resources).set({ indexingStatus: "done", indexingModel: readerOf(b), indexingError: null, updatedAt: now }).where(eq(resources.id, res.id)).run();
  })();
  if (isNew) logEvent(db, { type: "document.opened", unitId: res.unitId, topicId, refId: documentId, payload: { kind: "booklet", title: b.title } });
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
  if (!isBookletSource(q.source)) throw badRequest("Only booklet questions keep pictures.");
  checkImages(db, [...input.questionImageIds, ...input.solutionImageIds]);
  keepImages(db, q, input);
}

/** The student's own verdict on an answer. It replaces the score, and any AI marking stays readable. */
export function selfMarkAttempt(db: Db, attemptId: string, mark: SelfMark) {
  const a = db.select().from(attempts).where(eq(attempts.id, attemptId)).get();
  if (!a) throw notFound("Attempt");
  const q = db.select().from(questions).where(eq(questions.id, a.questionId)).get()!;
  if (!isBookletSource(q.source)) throw badRequest("You can mark your own answers to booklet questions only.");
  const score = SELF_MARK_SCORES[mark];
  db.update(attempts).set({ selfMark: mark, markedBy: "student", score, status: "marked", error: null }).where(eq(attempts.id, attemptId)).run();
  logEvent(db, { type: "attempt.marked", sessionId: a.sessionId, unitId: q.unitId, topicId: q.topicId, refId: a.id, payload: { score, by: "student" } });
  recomputeUnit(db, q.unitId);
  return db.select().from(attempts).where(eq(attempts.id, attemptId)).get()!;
}

import { and, asc, desc, eq, inArray } from "drizzle-orm";
import type { Db } from "../db/client";
import { attempts, examinerTips, flashcards, markings, mistakes, questions, resources, topicContent, topics, units } from "../db/schema";
import { newId } from "../lib/ids";
import { badRequest, HttpError, notFound } from "../lib/http";
import type { AiService, ApiMessage, ContentBlock } from "./service";
import {
  EXAMINER_TIPS_SYSTEM,
  ExaminerTipsSchema,
  FLASHCARDS_SYSTEM,
  FlashcardsSchema,
  GENERATION_SYSTEM,
  GeneratedQuestionsSchema,
  INDEXING_SYSTEM,
  LESSON_SYSTEM,
  LessonSchema,
  MARKING_SYSTEM,
  MarkingSchema,
  MarkSchemeIndexSchema,
  PaperIndexSchema,
  SUMMARY_SYSTEM,
  SessionSummarySchema,
  TRANSCRIPTION_SYSTEM,
  TranscriptionSchema,
  type LessonOutput,
} from "./prompts/tasks";
import { getSubject } from "@shared/curriculum";
import { subjectMarkingGuidance, unitContext } from "./prompts/common";
import { extractPdfPages, type FileStorage } from "../services/storage";
import { createCards, type NewCardInput } from "../services/flashcards";
import { insertQuestion, topicIdFromCode } from "../services/questions";
import { recomputeUnit } from "../services/progress";
import { refreshFinishedStatus, sharedPages } from "../services/documents";
import { logEvent } from "../services/events";
import { activityRecord, factualSummary, sessionActivity, completeSession } from "../services/sessions";
import type { Transcription } from "../db/schema";
import { getUnit } from "@shared/curriculum";

// AI features built on AiService. Each one reads what it needs from the database, makes one
// request, validates the answer and stores it with the model that produced it.

const unitOf = (db: Db, unitId: string) => {
  const u = db.select().from(units).where(eq(units.id, unitId)).get();
  if (!u) throw notFound("Unit");
  return u;
};

async function imageBlocks(storage: FileStorage, fileIds: string[]): Promise<ContentBlock[]> {
  const blocks: ContentBlock[] = [];
  for (const id of fileIds.slice(0, 20)) {
    const f = await storage.read(id);
    if (!f) continue;
    if (f.mime === "image/jpeg" || f.mime === "image/png" || f.mime === "image/webp") {
      blocks.push({ type: "image", source: { type: "base64", media_type: f.mime, data: f.data.toString("base64") } });
    }
  }
  return blocks;
}

async function pdfBlock(storage: FileStorage, fileId: string, from?: number | null, to?: number | null, title?: string): Promise<ContentBlock | null> {
  const f = await storage.read(fileId);
  if (!f || f.mime !== "application/pdf") return null;
  let data = f.data;
  if (from != null) {
    const part = await extractPdfPages(f.data, from, to ?? from);
    if (part) data = part;
  }
  if (data.length > 30 * 1024 * 1024) throw badRequest("The PDF is larger than the 30 MB the AI can read in one request.");
  return { type: "document", source: { type: "base64", media_type: "application/pdf", data: data.toString("base64") }, title };
}

/** The pages a question needs beside its own, for example the poem it is about. */
async function sourceBlocks(storage: FileStorage, fileId: string, q: typeof questions.$inferSelect): Promise<ContentBlock[]> {
  const sources = getUnit(q.unitId)?.assessment.sources;
  if (!sources || q.answerPageStart == null) return [];
  const doc = await pdfBlock(storage, fileId, q.answerPageStart, q.answerPageEnd, `The ${sources} for question ${q.questionNumber ?? ""}`);
  return doc ? [doc, { type: "text", text: `Above: pages of the ${sources} that question ${q.questionNumber ?? ""} is about.` }] : [];
}

/** The most marks the AI may give a question that has none printed. */
const MAX_ESTIMATED_MARKS = 30;

/** The question and its marking basis, as content blocks. */
async function questionBlocks(db: Db, storage: FileStorage, q: typeof questions.$inferSelect) {
  const blocks: ContentBlock[] = [];
  let basis: "official" | "ai_generated" | "general_criteria" | "user" | "worked_solution" | "printed_scheme" = "general_criteria";
  if (q.layout) {
    // A booklet from another site: the pictures were taken from the student's copy when the answer was handed in.
    const asked = await imageBlocks(storage, q.layout.questionImages ?? []);
    if (!asked.length) throw new HttpError(409, "The app needs the page of the booklet to mark this. Open the booklet and choose AI marks it there.", "booklet_pictures_missing");
    const solved = await imageBlocks(storage, q.layout.solutionImages ?? []);
    if (q.source === "topical") {
      blocks.push(...asked, { type: "text", text: `Above: question ${q.questionNumber ?? ""} (${q.marks} marks) as printed in a set of Edexcel past paper questions by topic, collected by Physics & Maths Tutor ("${q.title}").` });
      if (solved.length) {
        blocks.push(...solved, { type: "text", text: "Above: the mark scheme printed for this question in the set. Mark against it point by point." });
        basis = "printed_scheme";
      } else {
        blocks.push({ type: "text", text: "The set prints no mark scheme for this question. Work it out in full yourself before you mark, and say in \"criteriaApplied\" that the marking rests on your own solution." });
      }
      return { blocks, basis };
    }
    blocks.push(...asked, { type: "text", text: `Above: question ${q.questionNumber ?? ""} as printed in a MadAsMaths booklet by Dr Trifon Madas ("${q.title}"). It is not a Pearson question. White areas cover the printed answers.` });
    if (solved.length) {
      blocks.push(...solved, {
        type: "text",
        text: "Above: the booklet's printed answers and its author's handwritten worked solution, where the booklet has them. Mark against them. This is not an official mark scheme: give method and accuracy marks the way an Edexcel examiner would, and accept any other correct method. If your own working shows a printed answer is wrong, say so in \"uncertainty\".",
      });
      basis = "worked_solution";
    } else {
      blocks.push({ type: "text", text: "The booklet prints no separate answer or solution for this question. Work it out in full yourself before you mark, and say in \"criteriaApplied\" that the marking rests on your own solution." });
    }
    return { blocks, basis };
  }
  if (q.source === "official" && q.resourceId) {
    const res = db.select().from(resources).where(eq(resources.id, q.resourceId)).get();
    const origin = (r: { title: string; catalogueKey: string | null }) => (r.catalogueKey?.startsWith("pearson:") ? `Pearson's published "${r.title}"` : `the student's uploaded copy of "${r.title}"`);
    if (res) {
      const doc = await pdfBlock(storage, res.fileId, q.pageStart, q.pageEnd, `Question ${q.questionNumber ?? ""} from ${res.title}`);
      if (doc) blocks.push(doc, { type: "text", text: `Above: question ${q.questionNumber ?? ""} (${q.marks} marks) from ${origin(res)}.` });
      blocks.push(...(await sourceBlocks(storage, res.fileId, q)));
    }
    if (q.markSchemeResourceId) {
      const ms = db.select().from(resources).where(eq(resources.id, q.markSchemeResourceId)).get();
      if (ms && q.msPageStart != null) {
        const doc = await pdfBlock(storage, ms.fileId, q.msPageStart, q.msPageEnd, `Mark scheme pages for question ${q.questionNumber ?? ""}`);
        if (doc) {
          blocks.push(doc, { type: "text", text: `Above: the official mark scheme pages for this question, from ${origin(ms)}. Mark against it.` });
          basis = "official";
        }
      }
    }
    if (basis !== "official") blocks.push({ type: "text", text: "No official mark scheme is linked to this question. Mark using the unit's conventions and say that no official scheme was available." });
  } else {
    blocks.push({ type: "text", text: `Question (${q.marks} marks), ${q.source === "ai_generated" ? "AI-generated practice question" : "written by the student"}:\n\n${q.contentMd ?? q.title}` });
    if (q.markSchemeMd) {
      blocks.push({ type: "text", text: `${q.source === "ai_generated" ? "AI-written" : "Student-written"} mark scheme:\n\n${q.markSchemeMd}` });
      basis = q.source === "ai_generated" ? "ai_generated" : "user";
    }
  }
  return { blocks, basis };
}

/** Tells the AI which printed pages also hold another question, so it does not read that answer as this one. */
function sharedPageNote(db: Db, a: typeof attempts.$inferSelect, q: typeof questions.$inferSelect): string {
  const shared = sharedPages(db, a);
  if (!shared.length) return "";
  const list = shared.map((s) => `printed page ${s.page} also holds question ${s.questionNumbers.join(" and ")}`).join("; ");
  return ` Some pages are shared: ${list}. Use only the writing that answers question ${q.questionNumber ?? q.title}. Leave out writing that answers another question.`;
}

// ---------------------------------------------------------------------------------------------

type Reading = { transcription: Transcription; blank: boolean };

/** Readings running now. A stored "pending" only says that the handwriting has not been read yet. */
const readings = new Map<string, Promise<Reading>>();

export const isBeingRead = (attemptId: string) => readings.has(attemptId);

/** Reads the handwriting of an answer. Asking again while it is being read waits for the same reading. */
export function transcribeAttempt(db: Db, ai: AiService, storage: FileStorage, attemptId: string): Promise<Reading> {
  const running = readings.get(attemptId);
  if (running) return running;
  const reading = readHandwriting(db, ai, storage, attemptId).finally(() => readings.delete(attemptId));
  readings.set(attemptId, reading);
  return reading;
}

async function readHandwriting(db: Db, ai: AiService, storage: FileStorage, attemptId: string): Promise<Reading> {
  const a = db.select().from(attempts).where(eq(attempts.id, attemptId)).get();
  if (!a) throw notFound("Attempt");
  if (!a.imageFileIds.length) throw badRequest("This attempt has no page images to read. Submit it again from the workspace.");
  const q = db.select().from(questions).where(eq(questions.id, a.questionId)).get()!;
  const unit = unitOf(db, q.unitId);
  const images = await imageBlocks(storage, a.imageFileIds);
  if (!images.length) throw badRequest("The page images for this attempt are missing.");
  const content: ContentBlock[] = [
    { type: "text", text: `${unitContext(unit.id, { includeTopics: false })}\nQuestion: ${q.title}${q.marks ? ` (${q.marks} marks)` : ""}${q.parts.length ? `, parts ${q.parts.map((p) => p.label).join(", ")}` : ""}.` },
    ...images,
    { type: "text", text: `Transcribe the student's handwritten answer on these pages.${sharedPageNote(db, a, q)}` },
  ];
  db.update(attempts).set({ transcriptionStatus: "pending", error: null }).where(eq(attempts.id, attemptId)).run();
  try {
    const res = await ai.structured({
      feature: "transcription",
      effortKey: "transcription",
      about: { questionId: q.id, attemptId },
      system: TRANSCRIPTION_SYSTEM,
      messages: [{ role: "user", content }],
      maxTokens: 16000,
      schema: TranscriptionSchema,
    });
    const t: Transcription = {
      lines: res.data.lines.map((l) => ({ part: l.part, text: l.text, confidence: l.confidence, note: l.note || undefined })),
      diagrams: res.data.diagrams,
      unclear: res.data.unclear,
      overallConfidence: res.data.overallConfidence,
      model: res.model,
      createdAt: new Date().toISOString(),
    };
    // The student always checks what was read before it is marked, however sure the AI is.
    db.update(attempts).set({ transcription: t, transcriptionStatus: "needs_review" }).where(eq(attempts.id, attemptId)).run();
    return { transcription: t, blank: res.data.blank };
  } catch (err) {
    db.update(attempts)
      .set({ transcriptionStatus: "none", error: err instanceof Error ? err.message : String(err) })
      .where(eq(attempts.id, attemptId))
      .run();
    throw err;
  }
}

/** The student's corrections replace the AI reading; the original handwriting is not touched. */
export function confirmTranscription(db: Db, attemptId: string, lines: { part: string; text: string }[], answers: { location: string; answer: string }[] = []) {
  const a = db.select().from(attempts).where(eq(attempts.id, attemptId)).get();
  if (!a) throw notFound("Attempt");
  if (!a.transcription) throw badRequest("There is no transcription to confirm yet.");
  const t: Transcription = {
    ...a.transcription,
    lines: lines.map((l) => ({ part: l.part, text: l.text, confidence: "high" as const, note: "Confirmed by the student." })),
    unclear: a.transcription.unclear.map((u) => {
      const ans = answers.find((x) => x.location === u.location);
      return ans ? { ...u, reading: ans.answer } : u;
    }),
    overallConfidence: "high",
  };
  db.update(attempts).set({ transcription: t, transcriptionStatus: "confirmed" }).where(eq(attempts.id, attemptId)).run();
  return t;
}

/**
 * Marks a confirmed or typed answer. `stronger` is the "Re-mark" button: the stronger model, thinking
 * for longer, with the pictures of the handwriting. The earlier marking is kept.
 */
export async function markAttempt(db: Db, ai: AiService, storage: FileStorage, attemptId: string, opts: { stronger?: boolean } = {}) {
  const a = db.select().from(attempts).where(eq(attempts.id, attemptId)).get();
  if (!a) throw notFound("Attempt");
  if (a.transcriptionStatus === "pending" || a.transcriptionStatus === "needs_review") {
    throw new HttpError(409, "Check and confirm the transcription of your handwriting before marking.", "transcription_unconfirmed");
  }
  const hasTranscript = a.transcriptionStatus === "confirmed" && a.transcription;
  if (!hasTranscript && !a.typedAnswer) throw badRequest("There is no answer to mark.");
  const q = db.select().from(questions).where(eq(questions.id, a.questionId)).get()!;
  const unit = unitOf(db, q.unitId);
  const unitTopics = db.select({ id: topics.id, code: topics.code }).from(topics).where(eq(topics.unitId, unit.id)).all();
  const { blocks, basis } = await questionBlocks(db, storage, q);
  // MadAsMaths booklets print no marks. The first marking sets the total, and later ones use the same one.
  const setsTotal = !q.marks;
  const total = setsTotal
    ? `The booklet prints no marks. Decide how many marks an Edexcel paper would give the whole question (1 to ${MAX_ESTIMATED_MARKS}), put that in "marksAvailable", and mark the answer out of it.`
    : `Mark this answer out of ${q.marks}.${q.layout?.marksEstimated ? " The booklet prints no marks: this total was set the first time the question was marked." : ""}`;
  const answerText = [
    hasTranscript ? `Student's handwritten answer (transcription confirmed by the student):\n\n${a.transcription!.lines.map((l) => `${l.part ? `${l.part} ` : ""}${l.text}`).join("\n")}` : "",
    hasTranscript && a.transcription!.diagrams.length ? `Diagrams the student drew: ${a.transcription!.diagrams.join("; ")}` : "",
    a.typedAnswer ? `Student's typed answer:\n\n${a.typedAnswer}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  // The student confirmed what the handwriting says, so the pictures are only needed for what words
  // cannot carry: drawings and graphs.
  const pictures = opts.stronger || !hasTranscript || a.transcription!.diagrams.length > 0 ? (await imageBlocks(storage, a.imageFileIds)).slice(0, 8) : [];
  const content: ContentBlock[] = [
    { type: "text", text: `${unitContext(unit.id, { selectedOption: unit.selectedOption })}\n\n${subjectMarkingGuidance(unit.subjectId, unit.shortCode)}` },
    ...blocks,
    { type: "text", text: answerText },
    ...pictures,
    {
      type: "text",
      text: `${total} Conditions: ${a.mode}${a.hintsUsed ? `, ${a.hintsUsed} hints used` : ""}${a.timeSpentSec ? `, ${Math.round(a.timeSpentSec / 60)} minutes` : ""}.${sharedPageNote(db, a, q)} Topic codes for "topicCode": ${unitTopics.map((t) => t.code).join(", ")}.`,
    },
  ];
  db.update(attempts).set({ error: null }).where(eq(attempts.id, attemptId)).run();
  let res;
  try {
    const kind = opts.stronger ? "remark" : "marking";
    res = await ai.structured({ feature: kind, effortKey: kind, about: { questionId: q.id, attemptId }, system: MARKING_SYSTEM, messages: [{ role: "user", content }], maxTokens: 32000, schema: MarkingSchema });
  } catch (err) {
    db.update(attempts).set({ error: err instanceof Error ? err.message : String(err) }).where(eq(attempts.id, attemptId)).run();
    throw err;
  }
  const m = res.data;
  const available = setsTotal ? Math.max(1, Math.min(MAX_ESTIMATED_MARKS, Math.round(m.marksAvailable) || 1)) : q.marks;
  const awarded = Math.max(0, Math.min(available, Math.round(m.marksAwarded * 2) / 2));
  const markingId = newId();
  const now = new Date();
  db.$client.transaction(() => {
    db.insert(markings)
      .values({
        id: markingId,
        attemptId,
        model: res.model,
        marksAvailable: available,
        marksAwarded: awarded,
        resultLabel: m.resultLabel,
        feedback: { ...m, marksAwarded: awarded, marksAvailable: available, clamped: awarded !== m.marksAwarded || available !== m.marksAvailable },
        markSchemeBasis: basis,
        confidence: m.confidence,
        createdAt: now,
      })
      .run();
    db.delete(mistakes).where(eq(mistakes.attemptId, attemptId)).run();
    for (const mk of m.mistakes) {
      db.insert(mistakes)
        .values({
          id: newId(),
          attemptId,
          questionId: q.id,
          unitId: q.unitId,
          topicId: topicIdFromCode(db, q.unitId, mk.topicCode) ?? q.topicId,
          category: mk.category,
          description: mk.description.slice(0, 500),
          marksLost: Math.max(0, mk.marksLost),
          createdAt: now,
        })
        .run();
    }
    db.update(attempts)
      .set({ status: "marked", marksAwarded: awarded, marksAvailable: available, score: available ? awarded / available : 0, markedBy: "ai", error: null })
      .where(eq(attempts.id, attemptId))
      .run();
    if (setsTotal && q.layout) db.update(questions).set({ marks: available, layout: { ...q.layout, marksEstimated: true } }).where(eq(questions.id, q.id)).run();
  })();
  if (m.flashcards.length) {
    const cards: NewCardInput[] = m.flashcards.slice(0, 3).map((c) => ({ unitId: q.unitId, topicId: q.topicId, front: c.front, back: c.back, source: "mistake", sourceRef: attemptId }));
    try {
      createCards(db, cards);
    } catch {
      // Card creation problems must not lose the marking.
    }
  }
  logEvent(db, { type: "attempt.marked", sessionId: a.sessionId, unitId: q.unitId, topicId: q.topicId, refId: attemptId, payload: { score: available ? awarded / available : 0, model: res.model } });
  recomputeUnit(db, q.unitId);
  refreshFinishedStatus(db, a.documentId);
  return db.select().from(markings).where(eq(markings.id, markingId)).get()!;
}

// ---------------------------------------------------------------------------------------------

/** What Pearson's examiners said about a question, in short. Asked for with a button, then kept, so it is paid for once. */
export async function writeExaminerTips(db: Db, ai: AiService, storage: FileStorage, questionId: string) {
  const kept = db.select().from(examinerTips).where(eq(examinerTips.questionId, questionId)).get();
  if (kept) return kept;
  const q = db.select().from(questions).where(eq(questions.id, questionId)).get();
  if (!q) throw notFound("Question");
  const paper = q.resourceId ? db.select().from(resources).where(eq(resources.id, q.resourceId)).get() : null;
  const er = paper?.examinerReportId ? db.select().from(resources).where(eq(resources.id, paper.examinerReportId)).get() : null;
  if (!paper || !er || q.erPageStart == null) throw badRequest("There is no examiner report for this question.");
  const unit = unitOf(db, q.unitId);
  // At most three pages: the examiners' comments on this question, not the whole report.
  const report = await pdfBlock(storage, er.fileId, q.erPageStart, Math.min(q.erPageEnd ?? q.erPageStart, q.erPageStart + 2), "Examiner report");
  if (!report) throw badRequest("The examiner report could not be read.");
  const asked = await pdfBlock(storage, paper.fileId, q.pageStart, q.pageEnd, `Question ${q.questionNumber ?? ""}`);
  const res = await ai.structured({
    feature: "tips",
    effortKey: "light",
    about: { questionId },
    system: EXAMINER_TIPS_SYSTEM,
    messages: [
      {
        role: "user",
        content: [
          ...(asked ? [asked, { type: "text" as const, text: `Above: question ${q.questionNumber ?? ""} of "${paper.title}" (${unit.shortCode}, ${q.marks} marks).` }] : []),
          report,
          { type: "text", text: `Above: the pages of "${er.title}" that discuss question ${q.questionNumber ?? ""}. They may also cover the questions either side of it. Use only what they say about question ${q.questionNumber ?? ""}.` },
        ],
      },
    ],
    maxTokens: 8000,
    schema: ExaminerTipsSchema,
  });
  const row = { questionId, tips: res.data, model: res.model, createdAt: new Date() };
  db.insert(examinerTips).values(row).onConflictDoNothing().run();
  return row;
}

// ---------------------------------------------------------------------------------------------

export async function generateQuestions(
  db: Db,
  ai: AiService,
  input: { unitId: string; topicIds: string[]; count: number; difficulty?: number | null; style?: string | null },
) {
  const unit = unitOf(db, input.unitId);
  const topicRows = input.topicIds.length ? db.select().from(topics).where(inArray(topics.id, input.topicIds)).all() : [];
  for (const t of topicRows) if (t.unitId !== unit.id) throw badRequest(`Topic ${t.code} is not in ${unit.shortCode}.`);
  const count = Math.min(Math.max(1, input.count), 8);
  const existing = db
    .select({ title: questions.title })
    .from(questions)
    .where(and(eq(questions.unitId, unit.id), eq(questions.source, "ai_generated")))
    .orderBy(desc(questions.createdAt))
    .limit(40)
    .all();
  const focus = topicRows.length ? topicRows.map((t) => `${t.code} ${t.title}`).join("; ") : "any topics from the unit";
  const prompt = [
    unitContext(unit.id, { topicCodes: topicRows.map((t) => t.code), selectedOption: unit.selectedOption }),
    "",
    `Question style: ${getSubject(unit.subjectId)?.questionStyle ?? ""}`,
    `Write ${count} new practice question${count === 1 ? "" : "s"} on: ${focus}.`,
    input.difficulty ? `Target difficulty: ${input.difficulty} on a 1 to 5 scale.` : "Mix difficulties, mostly examination standard.",
    input.style ? `Student's request: ${input.style}` : "",
    existing.length ? `Avoid repeating these existing AI questions:\n${existing.map((e) => `- ${e.title}`).join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const res = await ai.structured({ feature: "generation", effortKey: "generation", system: GENERATION_SYSTEM, messages: [{ role: "user", content: prompt }], maxTokens: 32000, schema: GeneratedQuestionsSchema });
  const saved = res.data.questions.slice(0, count).map((g) => {
    const marksFromParts = g.parts.reduce((s, p) => s + (p.marks > 0 ? p.marks : 0), 0);
    return insertQuestion(db, {
      unitId: unit.id,
      topicId: topicIdFromCode(db, unit.id, g.topicCode) ?? topicRows[0]?.id ?? null,
      extraTopicIds: g.extraTopicCodes.map((c) => topicIdFromCode(db, unit.id, c)).filter((x): x is string => Boolean(x)),
      source: "ai_generated",
      title: g.title,
      marks: marksFromParts > 0 ? marksFromParts : 5,
      difficulty: g.difficulty,
      contentMd: g.contentMd,
      markSchemeMd: g.markSchemeMd,
      solutionMd: g.solutionMd,
      parts: g.parts.filter((p) => p.marks > 0),
      commandWord: g.commandWord,
      generationModel: res.model,
    });
  });
  logEvent(db, { type: "question.generated", unitId: unit.id, payload: { count: saved.length, model: res.model } });
  return saved;
}

// ---------------------------------------------------------------------------------------------

export function cachedLesson(db: Db, topicId: string) {
  return db.select().from(topicContent).where(and(eq(topicContent.topicId, topicId), eq(topicContent.kind, "lesson"))).orderBy(desc(topicContent.createdAt)).get() ?? null;
}

export async function generateLesson(db: Db, ai: AiService, topicId: string, opts: { regenerate?: boolean; request?: string | null } = {}) {
  const topic = db.select().from(topics).where(eq(topics.id, topicId)).get();
  if (!topic) throw notFound("Topic");
  if (!opts.regenerate) {
    const cached = cachedLesson(db, topicId);
    if (cached) return cached;
  }
  const unit = unitOf(db, topic.unitId);
  const parent = topic.parentId ? db.select().from(topics).where(eq(topics.id, topic.parentId)).get() : null;
  const children = db.select().from(topics).where(eq(topics.parentId, topicId)).orderBy(asc(topics.sortOrder)).all();
  const detail = [
    `Topic: ${topic.code} ${topic.title}${parent ? ` (within ${parent.code} ${parent.title})` : ""}.`,
    topic.points.length ? `Specification points held in the app:\n${topic.points.map((p) => `- ${p}`).join("\n")}` : "",
    children.length ? `Subtopics:\n${children.map((c) => `- ${c.code} ${c.title}${c.points.length ? `: ${c.points.join("; ")}` : ""}`).join("\n")}` : "",
    topic.formulas.length ? `Formulas listed for this topic: ${topic.formulas.map((f) => `$${f}$`).join(", ")}` : "",
    topic.themes.length ? `Themes: ${topic.themes.join("; ")}` : "",
    topic.toConfirm ? "Note: this topic's details are still to be confirmed against the official specification. Mention that briefly in the overview." : "",
    getSubject(unit.subjectId)?.lessonStyle ? `Lesson style: ${getSubject(unit.subjectId)!.lessonStyle}` : "",
    opts.request ? `The student asked for: ${opts.request}` : "",
  ]
    .filter(Boolean)
    .join("\n");
  const res = await ai.structured({
    feature: "lesson",
    effortKey: "generation",
    system: LESSON_SYSTEM,
    messages: [{ role: "user", content: `${unitContext(unit.id, { topicCodes: [topic.code], selectedOption: unit.selectedOption })}\n\n${detail}\n\nWrite the lesson.` }],
    maxTokens: 32000,
    schema: LessonSchema,
  });
  const row = { id: newId(), topicId, kind: "lesson" as const, content: res.data as unknown as Record<string, unknown>, model: res.model, createdAt: new Date() };
  db.insert(topicContent).values(row).run();
  logEvent(db, { type: "lesson.generated", unitId: unit.id, topicId, refId: row.id, payload: { model: res.model } });
  return row;
}

/** Adds the lesson's suggested cards to the deck (duplicates are skipped). */
export function addLessonFlashcards(db: Db, lessonId: string) {
  const lesson = db.select().from(topicContent).where(eq(topicContent.id, lessonId)).get();
  if (!lesson) throw notFound("Lesson");
  const topic = db.select().from(topics).where(eq(topics.id, lesson.topicId)).get()!;
  const content = lesson.content as unknown as LessonOutput;
  return createCards(
    db,
    (content.flashcards ?? []).map((c) => ({ unitId: topic.unitId, topicId: topic.id, front: c.front, back: c.back, source: "ai_generated" as const, sourceRef: `lesson:${lesson.id}` })),
  );
}

// ---------------------------------------------------------------------------------------------

export async function flashcardsFromText(db: Db, ai: AiService, input: { unitId: string; topicId?: string | null; text: string; source: "tutor" | "ai_generated"; sourceRef?: string | null; max?: number }) {
  const unit = unitOf(db, input.unitId);
  const existing = db.select({ front: flashcards.front }).from(flashcards).where(eq(flashcards.unitId, unit.id)).orderBy(desc(flashcards.createdAt)).limit(150).all();
  const max = Math.min(input.max ?? 8, 15);
  const prompt = [
    unitContext(unit.id, { selectedOption: unit.selectedOption }),
    "",
    `Material:\n"""\n${input.text.slice(0, 60_000)}\n"""`,
    existing.length ? `Existing cards in this unit (do not duplicate):\n${existing.map((e) => `- ${e.front.replace(/\n/g, " ").slice(0, 160)}`).join("\n")}` : "",
    `Write at most ${max} cards. Use topic codes from the unit content list.`,
  ].join("\n");
  const res = await ai.structured({ feature: "flashcards", effortKey: "light", system: FLASHCARDS_SYSTEM, messages: [{ role: "user", content: prompt }], maxTokens: 8000, schema: FlashcardsSchema });
  return createCards(
    db,
    res.data.cards.slice(0, max).map((c) => ({
      unitId: unit.id,
      topicId: topicIdFromCode(db, unit.id, c.topicCode) ?? input.topicId ?? null,
      front: c.front,
      back: c.back,
      source: input.source,
      sourceRef: input.sourceRef ?? null,
    })),
  );
}

// ---------------------------------------------------------------------------------------------

export async function endSessionWithSummary(db: Db, ai: AiService, sessionId: string) {
  const activity = sessionActivity(db, sessionId);
  const facts = factualSummary(activity);
  let summary: Record<string, unknown> = { ...facts, source: "record" };
  if (ai.configured && (activity.attempts.length || activity.events.length > 2)) {
    try {
      const res = await ai.structured({
        feature: "summary",
        effortKey: "light",
        system: SUMMARY_SYSTEM,
        messages: [{ role: "user", content: `${activityRecord(activity)}\n\nWrite the session summary.` }],
        maxTokens: 4000,
        schema: SessionSummarySchema,
      });
      summary = { ...res.data, stats: activity.stats, source: "ai", model: res.model };
    } catch (err) {
      summary = { ...facts, source: "record", aiError: err instanceof Error ? err.message : String(err) };
    }
  }
  summary.stats = activity.stats;
  return completeSession(db, sessionId, summary);
}

// ---------------------------------------------------------------------------------------------

export async function indexResource(db: Db, ai: AiService, storage: FileStorage, resourceId: string) {
  const res = db.select().from(resources).where(eq(resources.id, resourceId)).get();
  if (!res) throw notFound("Resource");
  if (!res.unitId) throw badRequest("Set the unit for this paper before indexing it.");
  if (res.kind !== "question_paper" && res.kind !== "mark_scheme") throw badRequest("Only question papers and mark schemes can be indexed.");
  const unit = unitOf(db, res.unitId);
  const doc = await pdfBlock(storage, res.fileId, null, null, res.title);
  if (!doc) throw badRequest("The file is not a readable PDF.");
  db.update(resources).set({ indexingStatus: "pending", indexingError: null, updatedAt: new Date() }).where(eq(resources.id, res.id)).run();
  const describe = `${res.kind === "question_paper" ? "Question paper" : "Mark scheme"} for ${unit.shortCode} (${unit.id})${res.series ? `, ${res.series}` : ""}${res.year ? ` ${res.year}` : ""}${res.paperCode ? `, paper ${res.paperCode}` : ""}.`;
  try {
    if (res.kind === "question_paper") {
      const out = await ai.structured({
        feature: "indexing",
        effortKey: "transcription",
        system: INDEXING_SYSTEM,
        messages: [{ role: "user", content: [doc, { type: "text", text: `${describe}\n\n${unitContext(unit.id, { selectedOption: unit.selectedOption })}\n\nIndex every question in this paper.` }] } as ApiMessage],
        maxTokens: 16000,
        schema: PaperIndexSchema,
      });
      const pageCount = storage.get(res.fileId)?.pageCount ?? 999;
      const existing = db.select().from(questions).where(eq(questions.resourceId, res.id)).all();
      db.$client.transaction(() => {
        for (const item of out.data.questions) {
          const pageStart = clampPage(item.pageStart, pageCount);
          const pageEnd = Math.max(pageStart, clampPage(item.pageEnd, pageCount));
          const topicId = topicIdFromCode(db, unit.id, item.topicCode);
          const extra = item.extraTopicCodes.map((c) => topicIdFromCode(db, unit.id, c)).filter((x): x is string => Boolean(x) && x !== topicId);
          const prev = existing.find((e) => e.questionNumber === item.number);
          const marks = item.marks > 0 ? Math.round(item.marks) : item.parts.reduce((s, p) => s + p.marks, 0) || 1;
          if (prev) {
            db.update(questions)
              .set({ pageStart, pageEnd, marks, topicId: prev.topicId ?? topicId, extraTopicIds: extra, title: item.title.slice(0, 300), parts: item.parts, commandWord: item.commandWord || null })
              .where(eq(questions.id, prev.id))
              .run();
          } else {
            insertQuestion(db, {
              unitId: unit.id,
              topicId,
              extraTopicIds: extra,
              source: res.isOfficial ? "official" : "user",
              resourceId: res.id,
              questionNumber: item.number,
              pageStart,
              pageEnd,
              marks,
              title: item.title,
              parts: item.parts.filter((p) => p.marks > 0),
              commandWord: item.commandWord,
              markSchemeResourceId: res.markSchemeId,
            });
          }
        }
        db.update(resources)
          .set({ indexingStatus: "done", indexingModel: out.model, indexingError: out.data.notes || null, updatedAt: new Date() })
          .where(eq(resources.id, res.id))
          .run();
      })();
      logEvent(db, { type: "paper.indexed", unitId: unit.id, refId: res.id, payload: { questions: out.data.questions.length, model: out.model } });
      return { questions: out.data.questions.length, notes: out.data.notes, model: out.model };
    }
    const out = await ai.structured({
      feature: "indexing",
      effortKey: "transcription",
      system: INDEXING_SYSTEM,
      messages: [{ role: "user", content: [doc, { type: "text", text: `${describe}\n\nList where the marking for each question starts and ends.` }] } as ApiMessage],
      maxTokens: 8000,
      schema: MarkSchemeIndexSchema,
    });
    const pageCount = storage.get(res.fileId)?.pageCount ?? 999;
    // Link to the question paper that uses this mark scheme, if any.
    const papers = db.select().from(resources).where(eq(resources.markSchemeId, res.id)).all();
    let linked = 0;
    db.$client.transaction(() => {
      for (const paper of papers) {
        const qs = db.select().from(questions).where(eq(questions.resourceId, paper.id)).all();
        for (const e of out.data.entries) {
          const q = qs.find((x) => x.questionNumber === e.number);
          if (!q) continue;
          const ps = clampPage(e.pageStart, pageCount);
          db.update(questions)
            .set({ markSchemeResourceId: res.id, msPageStart: ps, msPageEnd: Math.max(ps, clampPage(e.pageEnd, pageCount)) })
            .where(eq(questions.id, q.id))
            .run();
          linked++;
        }
      }
      db.update(resources)
        .set({ indexingStatus: "done", indexingModel: out.model, indexingError: out.data.notes || null, updatedAt: new Date() })
        .where(eq(resources.id, res.id))
        .run();
    })();
    return { entries: out.data.entries.length, linked, notes: out.data.notes, model: out.model, unlinkedReason: papers.length ? null : "Link this mark scheme to its question paper, then index again to connect the questions." };
  } catch (err) {
    db.update(resources)
      .set({ indexingStatus: "failed", indexingError: err instanceof Error ? err.message : String(err), updatedAt: new Date() })
      .where(eq(resources.id, res.id))
      .run();
    throw err;
  }
}

const clampPage = (p: number, max: number) => Math.max(1, Math.min(Math.round(p) || 1, max));

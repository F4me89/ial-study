import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { findQuestions } from "@shared/booklet";
import { eq } from "drizzle-orm";
import { PDFDocument } from "pdf-lib";
import { files, resources } from "../../src/server/db/schema";
import { sampleBooklet } from "../fixtures/booklet.mjs";
import { layoutOf } from "../fixtures/readBooklet";
import { makeTestApp, multipart, parseSse, PNG_1PX, type TestApp } from "./helpers";

const FILE = "standard_topics/integration/integration_by_parts.pdf";
const URL_OF_FILE = `https://madasmaths.com/archive/maths_booklets/${FILE}`;

let t: TestApp;
let pdf: Buffer;
let asked: string[] = [];
let reply: () => Buffer | Error;

beforeAll(async () => {
  t = await makeTestApp();
  pdf = await sampleBooklet();
  reply = () => pdf;
  t.ctx.storage.fetcher = async (url) => {
    asked.push(url);
    const data = reply();
    if (data instanceof Error) throw data;
    return { ok: true, status: 200, contentType: "application/pdf", data: new Uint8Array(data) };
  };
});
afterAll(async () => {
  await t.close();
});

const uuid = () => crypto.randomUUID();
const detail = async () => (await t.req<any>("GET", `/api/booklet?file=${encodeURIComponent(FILE)}`)).body;

async function indexOf(bytes: Buffer) {
  const layout = await layoutOf(bytes);
  return { file: FILE, fileId: (await detail()).fileId, pages: layout.map(({ width, height }) => ({ width, height })), questions: findQuestions(layout) };
}

/** Different bytes each time, because files are stored by their content. */
async function uploadImage(n: number): Promise<string> {
  const mp = multipart({}, { name: "crop.png", type: "image/png", data: Buffer.concat([PNG_1PX, Buffer.from([n])]) });
  const res = await t.app.inject({ method: "POST", url: "/api/files", payload: mp.payload, headers: { ...mp.headers, cookie: t.cookie, "x-ial-client": "1" } });
  return res.json().id;
}

const write = (documentId: string, pageId: string) =>
  t.req<any>("POST", "/api/sync", {
    ops: [{ opId: uuid(), kind: "stroke.add", documentId, ts: Date.now(), stroke: { id: uuid(), pageId, tool: "pen", color: "#1d4ed8", width: 2, points: "60,200,0.5;80,210,0.6;90,205,0.7", createdAt: Date.now() } }],
  });

const reading = { lines: [{ part: "", text: "$3x^2 = 3$", confidence: "high", note: "" }], diagrams: [], unclear: [], overallConfidence: "high", blank: false };
const marking = (awarded: number, available: number) => ({
  marksAvailable: available,
  marksAwarded: awarded,
  resultLabel: "partially_correct",
  confidence: "high",
  uncertainty: "",
  levelAwarded: "",
  parts: [],
  whatWasCorrect: ["Differentiated"],
  whatWasIncorrect: [],
  marksLost: [],
  criteriaApplied: "The booklet's worked solution",
  howToImprove: [],
  modelAnswer: "",
  examAdvice: [],
  mistakes: [],
  flashcards: [],
});
const lastPrompt = () => JSON.stringify(t.fake.calls[t.fake.calls.length - 1]!.params);

describe("MadAsMaths booklets", () => {
  it("download to the device once, from the MadAsMaths site", async () => {
    expect(await detail()).toMatchObject({ title: "Integration by parts", url: URL_OF_FILE, stored: false, ready: false, documentId: null, questions: [] });
    expect((await t.req("POST", "/api/booklet/download", { file: "../../etc/passwd" })).status).toBe(404);
    const first = await t.req<any>("POST", "/api/booklet/download", { file: FILE, topicId: "WMA14:6" });
    expect(first.status).toBe(200);
    expect(first.body).toMatchObject({ stored: true, ready: false, unitId: "WMA14" });
    expect(asked).toEqual([URL_OF_FILE]);
    await t.req("POST", "/api/booklet/download", { file: FILE });
    expect(asked).toHaveLength(1);
    // It is not one of the past papers.
    expect((await t.req<any[]>("GET", "/api/resources?subjectId=mathematics")).body.some((r) => r.title === "Integration by parts")).toBe(false);
  });

  it("open as one document with a page per PDF page and the questions in printed order", async () => {
    const index = await indexOf(pdf);
    const res = await t.req<any>("POST", "/api/booklet/index", index);
    expect(res.status, res.raw).toBe(200);
    expect(res.body.ready).toBe(true);
    expect(res.body.questions.map((q: any) => [q.number, q.stars, q.page, q.latest])).toEqual([
      ["1", "**", 2, null],
      ["2", "***+", 2, null],
      ["3", "****", 3, null],
      ["4", null, 5, null],
    ]);
    const doc = (await t.req<any>("GET", `/api/documents/${res.body.documentId}`)).body;
    expect(doc.document).toMatchObject({ kind: "booklet", title: "Integration by parts", unitId: "WMA14", status: "in_progress" });
    expect(doc.resource).toMatchObject({ booklet: "integration_by_parts", isOfficial: false });
    expect(doc.pages.map((p: any) => [p.pdfPage, p.width, p.height])).toEqual([1, 2, 3, 4, 5].map((n) => [n, 595, 842]));
    expect(doc.questions[0]).toMatchObject({ source: "madasmaths", marks: 0, title: "Integration by parts Q1", pageStart: 2 });
    expect(doc.questions[0].topicId).toMatch(/^WMA14:6/);
    expect(doc.questions[0].layout.covers.length).toBeGreaterThan(0);
    // The file's row knows where the bytes came from, so backups leave them out.
    expect(t.db.select().from(files).where(eq(files.id, res.body.fileId)).get()).toMatchObject({ sourceUrl: URL_OF_FILE, pageCount: 5 });
  });

  it("keep their questions out of the question bank and practice sets unless asked for", async () => {
    expect((await t.req<any>("GET", "/api/questions?unitId=WMA14")).body.total).toBe(0);
    const asked = await t.req<any>("GET", "/api/questions?unitId=WMA14&source=madasmaths");
    expect(asked.body.total).toBe(4);
    expect((await t.req("POST", "/api/practice", { unitIds: ["WMA14"], count: 3 })).status).toBe(404);
    const id = asked.body.questions[0].id;
    expect((await t.req<any>("GET", `/api/questions/${id}`)).body.resource).toMatchObject({ booklet: "integration_by_parts", fromPearson: false });
    expect((await t.req("POST", "/api/documents", { kind: "questions", questionIds: [id], mode: "practice" })).status).toBe(400);
    expect((await t.req("POST", "/api/attempts", { questionId: id, typedAnswer: "3" })).status).toBe(400);
  });

  it("let the student mark an answer, with or without writing in the app", async () => {
    const { documentId, questions } = await detail();
    const answer = { questionId: questions[1].id, pageIds: [], imageFileIds: [] };
    expect((await t.req("POST", `/api/documents/${documentId}/answers`, answer)).status).toBe(400);
    const made = await t.req<any>("POST", `/api/documents/${documentId}/answers`, { ...answer, selfMark: "partly" });
    expect(made.status, made.raw).toBe(200);
    expect(made.body).toMatchObject({ status: "marked", selfMark: "partly", markedBy: "student", score: 0.5, marksAvailable: null, transcriptionStatus: "none" });
    // Changing your mind changes the same attempt.
    const again = await t.req<any>("POST", `/api/attempts/${made.body.id}/self-mark`, { mark: "right" });
    expect(again.body).toMatchObject({ id: made.body.id, selfMark: "right", score: 1 });
    expect((await detail()).questions[1].latest).toMatchObject({ id: made.body.id, selfMark: "right", markedBy: "student" });
    // The booklet stays open, and the mark counts towards the topic.
    const doc = (await t.req<any>("GET", `/api/documents/${documentId}`)).body;
    expect(doc.document.status).toBe("in_progress");
    const topic = doc.questions[0].topicId;
    expect((await t.req<any>("GET", `/api/topics/${encodeURIComponent(topic)}`)).body.progress).toMatchObject({ attemptsCount: 1, recentAccuracy: 1 });
    expect((await t.req("POST", `/api/documents/${documentId}/submit`, { answers: [{ questionId: questions[0].id, pageIds: [], imageFileIds: [], typedAnswer: "3" }] })).status).toBe(400);
  });

  it("export only the pages written on, without the printed answers", async () => {
    const { documentId, questions } = await detail();
    const get = () => t.app.inject({ method: "GET", url: `/api/documents/${documentId}/export.pdf`, headers: { cookie: t.cookie } });
    expect((await get()).statusCode).toBe(400);
    const doc = (await t.req<any>("GET", `/api/documents/${documentId}`)).body;
    await write(documentId, doc.pages[1].id);
    const out = await get();
    expect(out.statusCode).toBe(200);
    expect((await PDFDocument.load(out.rawPayload)).getPageCount()).toBe(1);
    expect((await t.req<any>("GET", `/api/questions/${questions[0].id}`)).body.documentId).toBe(documentId);
  });

  it("have the AI read the handwriting, then mark it against the booklet's solution", async () => {
    const { documentId, questions } = await detail();
    const doc = (await t.req<any>("GET", `/api/documents/${documentId}`)).body;
    const page = doc.pages[1];
    await write(documentId, page.id);
    const [crop, printed, solved] = [await uploadImage(1), await uploadImage(2), await uploadImage(3)];
    const made = await t.req<any>("POST", `/api/documents/${documentId}/answers`, { questionId: questions[0].id, pageIds: [page.id], imageFileIds: [crop], questionImageIds: [printed], solutionImageIds: [solved] });
    expect(made.body).toMatchObject({ status: "submitted", marksAvailable: null, imageFileIds: [crop] });
    const id = made.body.id;
    t.fake.next(reading);
    expect((await t.req<any>("POST", `/api/attempts/${id}/transcribe`)).status).toBe(200);
    expect(lastPrompt()).not.toContain("(0 marks)");
    expect((await t.req("POST", `/api/attempts/${id}/transcription`, { lines: [{ part: "", text: "gradient is 3" }] })).status).toBe(200);
    t.fake.next(marking(3, 4));
    const marked = await t.req<any>("POST", `/api/attempts/${id}/mark`);
    expect(marked.status, marked.raw).toBe(200);
    expect(marked.body).toMatchObject({ markSchemeBasis: "worked_solution", marksAwarded: 3, marksAvailable: 4 });
    expect(lastPrompt()).toContain("author's handwritten worked solution");
    expect(lastPrompt()).toContain("The booklet prints no marks. Decide how many marks");
    // The question and the solution. The student confirmed the reading, so their working goes as text.
    expect(lastPrompt().match(/"type":"image"/g)).toHaveLength(2);
    const after = (await t.req<any>("GET", `/api/attempts/${id}`)).body;
    expect(after.attempt).toMatchObject({ status: "marked", markedBy: "ai", score: 0.75 });
    expect(after.question).toMatchObject({ marks: 4, layout: { marksEstimated: true, questionImages: [printed], solutionImages: [solved] } });
    expect(after.booklet).toBe("integration_by_parts");
    expect((await t.req<any>("GET", `/api/documents/${documentId}`)).body.document.status).toBe("in_progress");
  });

  it("use the same total for the next try, and let the student overrule the AI", async () => {
    const { documentId, questions } = await detail();
    const made = await t.req<any>("POST", `/api/documents/${documentId}/answers`, { questionId: questions[0].id, pageIds: [], imageFileIds: [], typedAnswer: "gradient is 3" });
    expect(made.body.marksAvailable).toBe(4);
    t.fake.next(marking(9, 9));
    const marked = await t.req<any>("POST", `/api/attempts/${made.body.id}/mark`);
    expect(marked.body).toMatchObject({ marksAwarded: 4, marksAvailable: 4 });
    expect(lastPrompt()).toContain("Mark this answer out of 4.");
    const mine = await t.req<any>("POST", `/api/attempts/${made.body.id}/self-mark`, { mark: "wrong" });
    expect(mine.body).toMatchObject({ score: 0, markedBy: "student", marksAwarded: 4, marksAvailable: 4 });
    expect((await t.req<any>("GET", `/api/attempts/${made.body.id}`)).body.marking.marksAwarded).toBe(4);
  });

  it("say so when the AI has no picture of the question, or the booklet has no solution", async () => {
    const { documentId, questions } = await detail();
    const typed = { questionId: questions[3].id, pageIds: [], imageFileIds: [], typedAnswer: "x + c" };
    const bare = await t.req<any>("POST", `/api/documents/${documentId}/answers`, typed);
    const refused = await t.req<any>("POST", `/api/attempts/${bare.body.id}/mark`);
    expect(refused.status).toBe(409);
    expect(refused.body.code).toBe("booklet_pictures_missing");
    expect((await t.req("POST", `/api/questions/${questions[3].id}/images`, { questionImageIds: [await uploadImage(4)], solutionImageIds: [] })).status).toBe(200);
    t.fake.next(marking(1, 200));
    const marked = await t.req<any>("POST", `/api/attempts/${bare.body.id}/mark`);
    expect(marked.body).toMatchObject({ markSchemeBasis: "general_criteria", marksAvailable: 30 });
    expect(lastPrompt()).toContain("prints no separate answer or solution");
  });

  it("show the tutor the question, and tell it not to give the solution away", async () => {
    const { documentId, questions } = await detail();
    const conv = (await t.req<any>("POST", "/api/tutor/conversations", { questionId: questions[0].id, unitId: "WMA14" })).body;
    t.fake.next("Start by differentiating.");
    const sent = await t.req("POST", `/api/tutor/conversations/${conv.id}/messages`, { text: "How do I start?", clientId: uuid(), context: { screen: "Booklet", questionId: questions[0].id, documentId } });
    expect(parseSse(sent.raw).some((e) => e.event === "done"), sent.raw).toBe(true);
    expect(lastPrompt()).toContain("a MadAsMaths booklet by Dr Trifon Madas");
    expect(lastPrompt()).toContain("Do not reveal them unless");
    // Help on this question is recorded with the next answer to it, and only to it.
    const helped = await t.req<any>("POST", `/api/documents/${documentId}/answers`, { questionId: questions[0].id, pageIds: [], imageFileIds: [], selfMark: "right" });
    const alone = await t.req<any>("POST", `/api/documents/${documentId}/answers`, { questionId: questions[2].id, pageIds: [], imageFileIds: [], selfMark: "right" });
    expect([helped.body.tutorAssisted, alone.body.tutorAssisted]).toEqual([true, false]);
  });

  it("free the space and download again, with everything still there", async () => {
    const before = await detail();
    const removed = await t.req<any>("POST", "/api/booklet/remove", { file: FILE });
    expect(removed.body).toMatchObject({ stored: false, ready: true, documentId: before.documentId });
    expect((await t.req<any[]>("GET", "/api/booklets")).body).toEqual([{ file: FILE, stored: false, size: pdf.length, questions: 4, marked: 4 }]);
    asked = [];
    const back = await t.req<any>("POST", "/api/booklet/download", { file: FILE });
    expect(asked).toEqual([URL_OF_FILE]);
    expect(back.body).toEqual(before);
  });

  it("read a newer version again without losing answers", async () => {
    const before = await detail();
    await t.req("POST", "/api/booklet/remove", { file: FILE });
    const newer = await sampleBooklet({ extraPages: 1 });
    reply = () => newer;
    const back = await t.req<any>("POST", "/api/booklet/download", { file: FILE });
    expect(back.body).toMatchObject({ stored: true, ready: false });
    const after = await t.req<any>("POST", "/api/booklet/index", await indexOf(newer));
    expect(after.body.documentId).toBe(before.documentId);
    expect(after.body.questions.slice(0, 4).map((q: any) => [q.id, q.latest?.id])).toEqual(before.questions.map((q: any) => [q.id, q.latest?.id]));
    expect(after.body.questions).toHaveLength(5);
    expect((await t.req<any>("GET", `/api/documents/${before.documentId}`)).body.pages).toHaveLength(6);
  });

  it("explain a failed download, and take the student's saved copy instead", async () => {
    const other = "basic_topics/various/surds.pdf";
    reply = () => new Error("Load failed");
    const failed = await t.req<any>("POST", "/api/booklet/download", { file: other });
    expect(failed.status).toBe(502);
    expect(failed.body.error).toContain("Could not download surds.pdf from madasmaths.com (Load failed)");
    expect(failed.body.error).not.toContain("Pearson");
    reply = () => Buffer.from("This relay only fetches Pearson International A Level PDFs.");
    expect((await t.req<any>("POST", "/api/booklet/download", { file: other })).body.error).toContain("Your relay is an older version");

    const send = async (data: Buffer) => {
      const mp = multipart({ file: other }, { name: "surds.pdf", type: "application/pdf", data });
      return t.app.inject({ method: "POST", url: "/api/booklet/upload", payload: mp.payload, headers: { ...mp.headers, cookie: t.cookie, "x-ial-client": "1" } });
    };
    expect((await send(Buffer.from("not a pdf"))).statusCode).toBe(400);
    const up = await send(await sampleBooklet({ title: "SURDS" }));
    expect(up.statusCode, up.body).toBe(200);
    expect(up.json()).toMatchObject({ stored: true, ready: false, unitId: "WMA11" });
    const none = await t.req<any>("POST", "/api/booklet/index", { file: other, fileId: up.json().fileId, pages: [{ width: 595, height: 842 }], questions: [] });
    expect(none.status).toBe(400);
    expect(none.body.error).toContain("No questions were found");
    expect(t.db.select().from(resources).where(eq(resources.fileId, up.json().fileId)).get()?.indexingStatus).toBe("failed");
  });
});

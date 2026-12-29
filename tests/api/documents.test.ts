import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { learningEvents } from "../../src/server/db/schema";
import { makeTestApp, multipart, PNG_1PX, type TestApp } from "./helpers";

let t: TestApp;
beforeAll(async () => {
  t = await makeTestApp();
});
afterAll(async () => {
  await t.close();
});

const uuid = () => crypto.randomUUID();

async function uploadPaper(unitId = "WST02", pages = 4) {
  const pdf = await PDFDocument.create();
  for (let i = 0; i < pages; i++) pdf.addPage([595.28, 841.89]);
  const mp = multipart({ kind: "question_paper", unitId, series: "January", year: "2025", isOfficial: "false" }, { name: "paper.pdf", type: "application/pdf", data: Buffer.from(await pdf.save()) });
  const res = await t.app.inject({ method: "POST", url: "/api/resources", payload: mp.payload, headers: { ...mp.headers, cookie: t.cookie, "x-ial-client": "1" } });
  expect(res.statusCode).toBe(200);
  return res.json();
}

async function uploadPng(): Promise<string> {
  const mp = multipart({}, { name: "page.png", type: "image/png", data: PNG_1PX });
  const res = await t.app.inject({ method: "POST", url: "/api/files", payload: mp.payload, headers: { ...mp.headers, cookie: t.cookie, "x-ial-client": "1" } });
  return res.json().id;
}

function strokeOp(documentId: string, pageId: string) {
  return {
    opId: uuid(),
    kind: "stroke.add",
    documentId,
    ts: Date.now(),
    stroke: { id: uuid(), pageId, tool: "pen", color: "#1e293b", width: 0.9, points: "100,100,0.4;120,110,0.6;140,105,0.5", createdAt: Date.now() },
  };
}

describe("paper documents", () => {
  it("picks up questions indexed after the paper was opened", async () => {
    const paper = await uploadPaper();
    const doc = await t.req<any>("POST", "/api/documents", { kind: "paper", resourceId: paper.id, mode: "practice" });
    expect(doc.status).toBe(200);
    const docId = doc.body.document.id;
    expect(doc.body.document.questionIds).toEqual([]);
    expect(doc.body.pages.every((p: any) => p.questionId === null)).toBe(true);

    const q2 = await t.req<any>("POST", `/api/resources/${paper.id}/questions`, { questionNumber: "2", title: "Poisson approximation", marks: 7, pageStart: 3, pageEnd: 4 });
    const q1 = await t.req<any>("POST", `/api/resources/${paper.id}/questions`, { questionNumber: "1", title: "Continuous uniform", marks: 5, pageStart: 2, pageEnd: 2 });
    expect(q1.status).toBe(200);
    expect(q2.body.source).toBe("user");

    const open = await t.req<any>("POST", `/api/documents/${docId}/open`);
    expect(open.body).toEqual({ ok: true, questionsChanged: true });
    const bundle = await t.req<any>("GET", `/api/documents/${docId}`);
    expect(bundle.body.document.questionIds).toEqual([q1.body.id, q2.body.id]);
    expect(bundle.body.pages.map((p: any) => p.questionId)).toEqual([null, q1.body.id, q2.body.id, q2.body.id]);

    const again = await t.req<any>("POST", `/api/documents/${docId}/open`);
    expect(again.body.questionsChanged).toBe(false);
  });

  it("refuses to remove printed pages but allows extra answer pages to be removed", async () => {
    const paper = await uploadPaper("WME02", 2);
    const doc = await t.req<any>("POST", "/api/documents", { kind: "paper", resourceId: paper.id, mode: "practice" });
    const docId = doc.body.document.id;
    const pdfPage = doc.body.pages[0];
    const del = await t.req<any>("POST", "/api/sync", { ops: [{ opId: uuid(), kind: "page.delete", documentId: docId, ts: Date.now(), pageId: pdfPage.id }] });
    expect(del.body.rejected).toHaveLength(1);
    expect(del.body.rejected[0].reason).toMatch(/cannot be removed/);

    const extra = { id: uuid(), kind: "lined", label: "Extra page", questionId: null, width: 595.28, height: 841.89, sortKey: 99_000 };
    await t.req("POST", "/api/sync", { ops: [{ opId: uuid(), kind: "page.add", documentId: docId, ts: Date.now(), page: extra }] });
    const removed = await t.req<any>("POST", "/api/sync", { ops: [{ opId: uuid(), kind: "page.delete", documentId: docId, ts: Date.now() + 1, pageId: extra.id }] });
    expect(removed.body.rejected).toEqual([]);
    const bundle = await t.req<any>("GET", `/api/documents/${docId}`);
    expect(bundle.body.pages.map((p: any) => p.id)).not.toContain(extra.id);
  });
});

describe("submitting handwriting", () => {
  it("checks the answers before creating attempts and filters attempts by document", async () => {
    const q = await t.req<any>("POST", "/api/questions", { unitId: "WDM11", topicId: "WDM11:1.2", title: "Bubble sort", marks: 4, contentMd: `Sort 5, 3, 8 using a bubble sort. ${uuid()}`, markSchemeMd: "M1 A1 A1 A1" });
    const doc = await t.req<any>("POST", "/api/documents", { kind: "questions", questionIds: [q.body.id], mode: "practice" });
    const docId = doc.body.document.id;
    const answerPage = doc.body.pages.find((p: any) => p.kind === "lined");

    const empty = await t.req<any>("POST", `/api/documents/${docId}/submit`, { answers: [{ questionId: q.body.id, pageIds: [answerPage.id], imageFileIds: [] }] });
    expect(empty.status).toBe(400);
    expect(empty.body.error).toMatch(/No answers found/);

    const foreignPage = await t.req<any>("POST", `/api/documents/${docId}/submit`, { answers: [{ questionId: q.body.id, pageIds: [uuid()], imageFileIds: [] }] });
    expect(foreignPage.status).toBe(400);
    const missingImage = await t.req<any>("POST", `/api/documents/${docId}/submit`, { answers: [{ questionId: q.body.id, pageIds: [answerPage.id], imageFileIds: ["a".repeat(64)] }] });
    expect(missingImage.status).toBe(400);
    expect(missingImage.body.error).toMatch(/was not uploaded/);

    await t.req("POST", "/api/sync", { ops: [strokeOp(docId, answerPage.id)] });
    const image = await uploadPng();
    const ok = await t.req<any>("POST", `/api/documents/${docId}/submit`, { answers: [{ questionId: q.body.id, pageIds: [answerPage.id], imageFileIds: [image] }], timeSpentSec: 120 });
    expect(ok.status).toBe(200);
    expect(ok.body.attemptIds).toHaveLength(1);
    expect(ok.body.examConditionsKept).toBe(false);

    const list = await t.req<any[]>("GET", `/api/attempts?documentId=${docId}`);
    expect(list.body.map((a) => a.id)).toEqual(ok.body.attemptIds);
    const none = await t.req<any[]>("GET", `/api/attempts?documentId=${uuid()}`);
    expect(none.body).toEqual([]);

    // Handing in an answer leaves the work open. Finishing locks it.
    expect((await t.req<any>("GET", `/api/documents/${docId}`)).body.document.status).toBe("in_progress");
    const finished = await t.req<any>("POST", `/api/documents/${docId}/finish`);
    expect(finished.body.document.status).toBe("submitted");
    const pdf = await t.app.inject({ method: "GET", url: `/api/documents/${docId}/export.pdf`, headers: { cookie: t.cookie } });
    expect(pdf.statusCode).toBe(200);
    expect(pdf.headers["content-type"]).toBe("application/pdf");
    expect(pdf.rawPayload.subarray(0, 5).toString()).toBe("%PDF-");
  });

  it("refuses to submit a notebook, which has no questions", async () => {
    const nb = await t.req<any>("POST", "/api/documents", { kind: "notebook", title: "Rough work", unitId: "WFM01" });
    expect(nb.status).toBe(200);
    const res = await t.req<any>("POST", `/api/documents/${nb.body.document.id}/submit`, { answers: [{ questionId: uuid(), pageIds: [], imageFileIds: [] }] });
    expect(res.status).toBe(400);
  });
});

describe("a paper answered one question at a time", () => {
  const typed = (questionId: string, text: string) => ({ questionId, pageIds: [], imageFileIds: [], typedAnswer: text });

  async function openPaper(unitId = "WST02") {
    const paper = await uploadPaper(unitId, 4);
    const add = (n: string, from: number, to: number) => t.req<any>("POST", `/api/resources/${paper.id}/questions`, { questionNumber: n, title: `Part ${n}`, marks: 5, pageStart: from, pageEnd: to });
    // Page 3 has the end of question 1 and the start of question 2.
    const [q1, q2, q3] = [await add("1", 2, 3), await add("2", 3, 3), await add("3", 4, 4)].map((r) => r.body);
    const doc = (await t.req<any>("POST", "/api/documents", { kind: "paper", resourceId: paper.id, mode: "practice" })).body;
    return { paper, doc, id: doc.document.id as string, q1, q2, q3 };
  }
  const reading = (text: string) => ({ lines: [{ part: "", text, confidence: "high", note: "" }], diagrams: [], unclear: [], overallConfidence: "high", blank: false });
  const marked = (n: number) => ({
    marksAvailable: 5, marksAwarded: n, resultLabel: "partially_correct", confidence: "high", uncertainty: "", levelAwarded: "", parts: [], whatWasCorrect: [], whatWasIncorrect: [],
    marksLost: [], criteriaApplied: "", howToImprove: [], modelAnswer: "", examAdvice: [], mistakes: [], flashcards: [],
  });

  it("stays open after one answer is submitted and marked, and locks only when finished", async () => {
    const { id, paper, q1, q2, q3 } = await openPaper();
    const first = await t.req<any>("POST", `/api/documents/${id}/submit`, { answers: [typed(q1.id, "x = 2")] });
    expect(first.status).toBe(200);
    expect(first.body.attempts).toHaveLength(1);
    t.fake.next(marked(3));
    expect((await t.req("POST", `/api/attempts/${first.body.attemptIds[0]}/mark`)).status).toBe(200);
    // Every answer so far is marked, but the paper is not finished.
    expect((await t.req<any>("GET", `/api/documents/${id}`)).body.document.status).toBe("in_progress");

    const second = await t.req<any>("POST", `/api/documents/${id}/submit`, { answers: [typed(q2.id, "mean 4")] });
    expect(second.status).toBe(200);
    const listed = (await t.req<any[]>("GET", `/api/documents?resourceId=${paper.id}`)).body;
    expect(listed).toHaveLength(1);
    expect(listed[0]).toMatchObject({ id, status: "in_progress", answered: 2, marked: 1, marksAwarded: 3, marksAvailable: 5 });

    const finished = await t.req<any>("POST", `/api/documents/${id}/finish`);
    expect(finished.body.document.status).toBe("submitted");
    expect(finished.body.document.submittedAt).toBeTruthy();
    // Marking the last answer of a finished paper completes it.
    t.fake.next(marked(5));
    await t.req("POST", `/api/attempts/${second.body.attemptIds[0]}/mark`);
    expect((await t.req<any>("GET", `/api/documents/${id}`)).body.document.status).toBe("marked");

    // Reopened, it takes more answers and the earlier ones are untouched.
    expect((await t.req<any>("POST", `/api/documents/${id}/reopen`)).body.document).toMatchObject({ status: "in_progress", submittedAt: null });
    const again = await t.req<any>("POST", `/api/documents/${id}/submit`, { answers: [typed(q1.id, "x = 3"), typed(q3.id, "yes")] });
    expect(again.status).toBe(200);
    const old = (await t.req<any>("GET", `/api/attempts/${first.body.attemptIds[0]}`)).body;
    expect(old.attempt).toMatchObject({ typedAnswer: "x = 2", status: "marked", marksAwarded: 3 });
    expect(old.document).toMatchObject({ id, status: "in_progress", kind: "paper" });
    // The latest answer to a question is the one that counts.
    expect((await t.req<any[]>("GET", `/api/documents?resourceId=${paper.id}`)).body[0]).toMatchObject({ answered: 3, marked: 1 });
  });

  it("reopens a paper locked by an earlier version of the app", async () => {
    const { id, q1 } = await openPaper("WME02");
    t.db.$client.prepare("update workspace_documents set status = 'submitted', submitted_at = ? where id = ?").run(Date.now(), id);
    expect((await t.req<any>("POST", `/api/documents/${id}/reopen`)).body.document.status).toBe("in_progress");
    expect((await t.req<any>("POST", `/api/documents/${id}/submit`, { answers: [typed(q1.id, "2 m/s")] })).status).toBe(200);
  });

  it("does not finish or reopen notebooks and booklets", async () => {
    const nb = await t.req<any>("POST", "/api/documents", { kind: "notebook", title: "Rough work", unitId: "WFM01" });
    expect((await t.req("POST", `/api/documents/${nb.body.document.id}/finish`)).status).toBe(400);
    expect((await t.req("POST", `/api/documents/${uuid()}/reopen`)).status).toBe(404);
  });

  it("keeps the picture that was handed in when the student writes more, and tells the AI about shared pages", async () => {
    const { id, doc, q1 } = await openPaper();
    const shared = doc.pages.find((p: any) => p.pdfPage === 3);
    await t.req("POST", "/api/sync", { ops: [strokeOp(id, shared.id)] });
    const image = await uploadPng();
    const own = doc.pages.filter((p: any) => p.pdfPage === 2 || p.pdfPage === 3).map((p: any) => p.id);
    const sub = await t.req<any>("POST", `/api/documents/${id}/submit`, { answers: [{ questionId: q1.id, pageIds: own, imageFileIds: [image] }] });
    const attemptId = sub.body.attemptIds[0];
    await t.req("POST", "/api/sync", { ops: [strokeOp(id, shared.id)] });
    expect((await t.req<any>("GET", `/api/attempts/${attemptId}`)).body.attempt.imageFileIds).toEqual([image]);

    t.fake.next(reading("x = 2"));
    expect((await t.req("POST", `/api/attempts/${attemptId}/transcribe`)).status).toBe(200);
    const sent = JSON.stringify(t.fake.calls.at(-1)!.params.messages);
    expect(sent).toContain("printed page 3 also holds question 2");
    expect(sent).toContain("Use only the writing that answers question 1");
  });
});

describe("learning history", () => {
  it("pages through events without skipping ones logged in the same millisecond", async () => {
    const t2 = await makeTestApp({ ai: false });
    const base = Date.now() - 60_000;
    const rows = [0, 1, 2, 2, 2, 3, 4].map((offset, i) => ({
      id: `evt_${String(i).padStart(8, "0")}`,
      type: "note.saved",
      subjectId: "mathematics",
      payload: {},
      createdAt: new Date(base + offset * 1000),
    }));
    t2.db.insert(learningEvents).values(rows).run();
    const seen: string[] = [];
    let before: number | undefined;
    for (let guard = 0; guard < 10; guard++) {
      const page = await t2.req<any[]>("GET", `/api/history?subjectId=mathematics&type=note.saved&limit=2${before ? `&before=${before}` : ""}`);
      if (!page.body.length) break;
      seen.push(...page.body.map((e) => e.id));
      before = new Date(page.body[page.body.length - 1].oldestAt).getTime();
    }
    expect(seen.sort()).toEqual(rows.map((r) => r.id).sort());
    await t2.close();
  });
});

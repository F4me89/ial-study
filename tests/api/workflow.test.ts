import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { makeTestApp, multipart, parseSse, PNG_1PX, type TestApp } from "./helpers";

let t: TestApp;
beforeAll(async () => {
  t = await makeTestApp();
});
afterAll(async () => {
  await t.close();
});

const uuid = () => crypto.randomUUID();

async function makeQuestion(unitId = "WST01", topicId = "WST01:2.1", marks = 4) {
  const r = await t.req<any>("POST", "/api/questions", { unitId, topicId, title: `Question ${uuid().slice(0, 6)}`, marks, contentMd: `Find $\\bar x$ for 2, 4, 6. [${marks}] ${uuid()}`, markSchemeMd: "M1 A1" });
  return r.body;
}

async function uploadPng(): Promise<string> {
  const mp = multipart({}, { name: "page.png", type: "image/png", data: PNG_1PX });
  const res = await t.app.inject({ method: "POST", url: "/api/files", payload: mp.payload, headers: { ...mp.headers, cookie: t.cookie, "x-ial-client": "1" } });
  return res.json().id;
}

const markingAnswer = (awarded: number, available: number) => ({
  marksAvailable: available,
  marksAwarded: awarded,
  resultLabel: awarded === available ? "fully_correct" : "partially_correct",
  confidence: "high",
  uncertainty: "",
  levelAwarded: "",
  parts: [{ part: "(a)", marksAvailable: available, marksAwarded: awarded, awarded: [{ code: "M1", reason: "Correct method" }], notAwarded: [] }],
  whatWasCorrect: ["Method"],
  whatWasIncorrect: awarded === available ? [] : ["Arithmetic slip"],
  marksLost: awarded === available ? [] : [{ marks: available - awarded, reason: "Slip" }],
  criteriaApplied: "AI-written mark scheme",
  howToImprove: ["Check arithmetic"],
  modelAnswer: "$\\bar x = 4$",
  examAdvice: ["Show the sum"],
  mistakes: awarded === available ? [] : [{ category: "algebra_or_arithmetic", description: "Added 2 + 4 + 6 as 14.", marksLost: available - awarded, topicCode: "2.1" }],
  flashcards: awarded === available ? [] : [{ front: "Formula for the mean of n values", back: "$\\bar x = \\frac{\\sum x}{n}$" }],
});

describe("handwriting sync", () => {
  it("applies operations once, in order, and keeps the latest state", async () => {
    const q = await makeQuestion();
    const doc = await t.req<any>("POST", "/api/documents", { kind: "questions", questionIds: [q.id], mode: "practice" });
    expect(doc.status).toBe(200);
    const pages = doc.body.pages;
    expect(pages.map((p: any) => p.kind)).toEqual(["question", "lined"]);
    const docId = doc.body.document.id;
    const strokeId = uuid();
    const add = { opId: uuid(), kind: "stroke.add", documentId: docId, ts: 1000, stroke: { id: strokeId, pageId: pages[1].id, tool: "pen", color: "#1d4ed8", width: 2, points: "10,10,0.5;20,20,0.6;30,25,0.7", createdAt: 1000 } };
    const first = await t.req<any>("POST", "/api/sync", { ops: [add] });
    expect(first.body.applied).toEqual([add.opId]);
    const replay = await t.req<any>("POST", "/api/sync", { ops: [add] });
    expect(replay.body.applied).toEqual([add.opId]);
    let bundle = await t.req<any>("GET", `/api/documents/${docId}`);
    expect(bundle.body.strokes.length).toBe(1);

    const del = { opId: uuid(), kind: "stroke.delete", documentId: docId, ts: 3000, strokeIds: [strokeId] };
    const staleRestore = { opId: uuid(), kind: "stroke.restore", documentId: docId, ts: 2000, strokeIds: [strokeId] };
    await t.req("POST", "/api/sync", { ops: [del, staleRestore] });
    bundle = await t.req<any>("GET", `/api/documents/${docId}`);
    expect(bundle.body.strokes.length).toBe(0);
    const restore = { opId: uuid(), kind: "stroke.restore", documentId: docId, ts: 4000, strokeIds: [strokeId] };
    await t.req("POST", "/api/sync", { ops: [restore] });
    bundle = await t.req<any>("GET", `/api/documents/${docId}`);
    expect(bundle.body.strokes.length).toBe(1);

    const newPage = { opId: uuid(), kind: "page.add", documentId: docId, ts: 5000, page: { id: uuid(), kind: "grid", label: "Extra", questionId: q.id, width: 595.28, height: 841.89, sortKey: 2500 } };
    const timer1 = { opId: uuid(), kind: "document.timer", documentId: docId, ts: 5000, elapsedSec: 300 };
    const timer0 = { opId: uuid(), kind: "document.timer", documentId: docId, ts: 4000, elapsedSec: 100 };
    await t.req("POST", "/api/sync", { ops: [newPage, timer1, timer0] });
    bundle = await t.req<any>("GET", `/api/documents/${docId}`);
    expect(bundle.body.pages.length).toBe(3);
    expect(bundle.body.document.timerElapsedSec).toBe(300);

    const bad = await t.req<any>("POST", "/api/sync", { ops: [{ ...add, opId: uuid(), stroke: { ...add.stroke, id: uuid(), pageId: uuid() } }] });
    expect(bad.body.rejected.length).toBe(1);
    const invalid = await t.req<any>("POST", "/api/sync", { ops: [{ ...add, opId: uuid(), stroke: { ...add.stroke, points: "nonsense" } }] });
    expect(invalid.status).toBe(400);
  });
});

describe("submit, transcribe, confirm, mark", () => {
  it("runs the whole flow and updates progress, mistakes and flashcards", async () => {
    const q = await makeQuestion("WST01", "WST01:2.1", 4);
    const doc = await t.req<any>("POST", "/api/documents", { kind: "questions", questionIds: [q.id], mode: "timed", timeLimitSec: 600 });
    const docId = doc.body.document.id;
    const answerPage = doc.body.pages[1];

    const empty = await t.req<any>("POST", `/api/documents/${docId}/submit`, { answers: [{ questionId: q.id, pageIds: [answerPage.id], imageFileIds: [] }] });
    expect(empty.status).toBe(400);

    await t.req("POST", "/api/sync", {
      ops: [{ opId: uuid(), kind: "stroke.add", documentId: docId, ts: 1, stroke: { id: uuid(), pageId: answerPage.id, tool: "pen", color: "#111111", width: 2, points: "5,5,0.5;50,60,0.5", createdAt: 1 } }],
    });
    const img = await uploadPng();
    const sub = await t.req<any>("POST", `/api/documents/${docId}/submit`, { answers: [{ questionId: q.id, pageIds: [answerPage.id], imageFileIds: [img] }], timeSpentSec: 420 });
    expect(sub.status).toBe(200);
    expect(sub.body.examConditionsKept).toBe(true);
    const attemptId = sub.body.attemptIds[0];

    // Unclear handwriting: the transcription must be checked before marking.
    t.fake.next({
      lines: [{ part: "(a)", text: "$\\bar x = 14/3$", confidence: "medium", note: "The 14 could be 11." }],
      diagrams: [],
      unclear: [{ location: "(a) line 1", reading: "14", question: "Is this 14 or 11?" }],
      overallConfidence: "medium",
      blank: false,
    });
    // Handed in, but nobody is reading it yet.
    const waiting = (await t.req<any>("GET", `/api/attempts/${attemptId}`)).body;
    expect(waiting.attempt.transcriptionStatus).toBe("pending");
    expect(waiting.reading).toBe(false);
    expect((await t.req<any>("GET", `/api/attempts?documentId=${docId}`)).body[0].handwritten).toBe(true);
    // Asked for twice at once, the handwriting is read once.
    const calls = t.fake.calls.length;
    const [tr, again] = await Promise.all([t.req<any>("POST", `/api/attempts/${attemptId}/transcribe`), t.req<any>("POST", `/api/attempts/${attemptId}/transcribe`)]);
    expect(tr.status).toBe(200);
    expect(again.body).toEqual(tr.body);
    expect(t.fake.calls.length).toBe(calls + 1);
    expect((await t.req<any>("GET", `/api/attempts/${attemptId}`)).body.attempt.transcriptionStatus).toBe("needs_review");
    const sent = t.fake.calls.at(-1)!.params as any;
    expect(sent.model).toBe("claude-sonnet-5-5");
    expect(sent.thinking).toEqual({ type: "adaptive" });
    expect(sent.output_config.effort).toBe("medium");
    expect(sent.output_config.format.type).toBe("json_schema");
    expect(sent.temperature).toBeUndefined();
    expect(JSON.stringify(sent.messages)).toContain("image/png");

    const early = await t.req<any>("POST", `/api/attempts/${attemptId}/mark`);
    expect(early.status).toBe(409);

    const confirmed = await t.req<any>("POST", `/api/attempts/${attemptId}/transcription`, { lines: [{ part: "(a)", text: "$\\bar x = 14/3$" }], answers: [{ location: "(a) line 1", answer: "14" }] });
    expect(confirmed.body.overallConfidence).toBe("high");

    t.fake.next(markingAnswer(2, 4));
    const marked = await t.req<any>("POST", `/api/attempts/${attemptId}/mark`);
    expect(marked.status).toBe(200);
    expect(marked.body.marksAwarded).toBe(2);
    expect(marked.body.model).toBe("claude-sonnet-5-5");
    expect(marked.body.markSchemeBasis).toBe("user");

    const detail = await t.req<any>("GET", `/api/attempts/${attemptId}`);
    expect(detail.body.attempt.status).toBe("marked");
    expect(detail.body.attempt.score).toBe(0.5);
    expect(detail.body.mistakes[0].topicId).toBe("WST01:2.1");

    const cards = await t.req<any>("GET", "/api/flashcards?unitId=WST01&source=mistake");
    expect(cards.body.total).toBe(1);

    const unit = await t.req<any>("GET", "/api/units/WST01");
    const topic = unit.body.topics.find((x: any) => x.id === "WST01:2.1");
    expect(topic.progress.state).toBe("understood");
    expect(topic.progress.attemptsCount).toBe(1);
    const parent = unit.body.topics.find((x: any) => x.id === "WST01:2");
    expect(parent.progress.attemptsCount).toBe(1);

    const profile = await t.req<any>("GET", "/api/profile?subjectId=mathematics");
    expect(profile.body.totals.markedAttempts).toBe(1);

    // Marks above the maximum are clamped.
    const q2 = await makeQuestion("WST01", "WST01:2.2", 3);
    const typed = await t.req<any>("POST", "/api/attempts", { questionId: q2.id, typedAnswer: "My answer" });
    t.fake.next(markingAnswer(9, 3));
    const clamped = await t.req<any>("POST", `/api/attempts/${typed.body.id}/mark`);
    expect(clamped.body.marksAwarded).toBe(3);

    const pdf = await t.app.inject({ method: "GET", url: `/api/documents/${docId}/export.pdf?feedback=1`, headers: { cookie: t.cookie } });
    expect(pdf.statusCode).toBe(200);
    const parsed = await PDFDocument.load(pdf.rawPayload);
    expect(parsed.getPageCount()).toBe(3);
  });

  it("marks with the marking model when one is chosen, and checks both models", async () => {
    t.ctx.config.markingModel = "claude-opus-5-6";
    try {
      const q = await makeQuestion();
      const typed = await t.req<any>("POST", "/api/attempts", { questionId: q.id, typedAnswer: "answer" });
      t.fake.next("", { stopReason: "refusal", category: "general_harms", model: "claude-opus-5-6" });
      const res = await t.req<any>("POST", `/api/attempts/${typed.body.id}/mark`);
      expect((t.fake.calls.at(-1)!.params as any).model).toBe("claude-opus-5-6");
      expect(res.body.error).toMatch(/Claude \(claude-opus-5-6\) declined/);
      for (const f of ["tutor", "transcription", "generation", "flashcards", "lesson", "indexing"] as const) expect(t.ctx.ai.modelFor(f)).toBe("claude-sonnet-5-5");
      const checked = await t.req<any>("POST", "/api/ai/verify");
      expect(checked.body).toMatchObject({ model: "claude-sonnet-5-5", check: { ok: true, model: "claude-sonnet-5-5" }, markingModel: "claude-opus-5-6", markingCheck: { ok: true, model: "claude-opus-5-6" } });
    } finally {
      t.ctx.config.markingModel = null;
    }
    expect((await t.req<any>("GET", "/api/ai/status")).body).toMatchObject({ markingModel: null, markingCheck: null });
  });

  it("reports a refusal instead of using another model", async () => {
    const q = await makeQuestion();
    const typed = await t.req<any>("POST", "/api/attempts", { questionId: q.id, typedAnswer: "answer" });
    t.fake.next("", { stopReason: "refusal", category: "general_harms" });
    const res = await t.req<any>("POST", `/api/attempts/${typed.body.id}/mark`);
    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/declined/);
    expect(res.body.error).toMatch(/Nothing was sent to another model/);
  });
});

describe("tutor", () => {
  it("streams replies, keeps history append-only and sends context as system messages", async () => {
    const conv = await t.req<any>("POST", "/api/tutor/conversations", { unitId: "WME02", topicId: "WME02:4" });
    expect(conv.status).toBe(200);
    t.fake.next(() => ({
      model: "claude-sonnet-5-5",
      content: [{ type: "thinking", thinking: "", signature: "sig1" }, { type: "text", text: "What do you know about momentum?" }],
      stop_reason: "end_turn",
      usage: {},
    }));
    const first = await t.req("POST", `/api/tutor/conversations/${conv.body.id}/messages`, { text: "Help me with collisions", clientId: uuid(), context: { screen: "Topic page", unitId: "WME02", topicId: "WME02:4" } });
    const events = parseSse(first.raw);
    expect(events.filter((e) => e.event === "delta").map((e) => e.data.text).join("")).toBe("What do you know about momentum?");
    expect(events.at(-1)!.event).toBe("done");

    t.fake.next("Good. Now apply Newton's law of restitution.");
    const clientId = uuid();
    await t.req("POST", `/api/tutor/conversations/${conv.body.id}/messages`, { text: "Momentum is conserved", clientId, context: { screen: "Topic page", unitId: "WME02", topicId: "WME02:4" } });
    const call = t.fake.calls.at(-1)!;
    expect(call.kind).toBe("stream");
    const msgs = (call.params as any).messages;
    expect(msgs.map((m: any) => m.role)).toEqual(["user", "system", "assistant", "user", "system"]);
    expect(msgs[2].content[0]).toEqual({ type: "thinking", thinking: "", signature: "sig1" });
    expect(msgs[1].content).toContain("Learning profile");
    // The first tutor message started M2, so the profile changed and was sent again.
    expect(msgs[4].content).toContain("Start M2");
    // Nothing changed since: the third turn carries the screen context but not the profile.
    t.fake.next("Which direction is positive?");
    await t.req("POST", `/api/tutor/conversations/${conv.body.id}/messages`, { text: "e = 0.5", clientId: uuid(), context: { screen: "Topic page", unitId: "WME02", topicId: "WME02:4" } });
    const third = (t.fake.calls.at(-1)!.params as any).messages;
    expect(third.map((m: any) => m.role)).toEqual(["user", "system", "assistant", "user", "system", "assistant", "user", "system"]);
    expect(third[7].content).not.toContain("Learning profile");
    expect(third[7].content).toContain("Current topic 4 Collisions");
    expect((call.params as any).system[0].text).toContain("personal tutor");
    expect((call.params as any).output_config.effort).toBe("medium");

    // Retrying with the same clientId returns the stored reply without a new API call.
    const callsBefore = t.fake.calls.length;
    const retry = await t.req("POST", `/api/tutor/conversations/${conv.body.id}/messages`, { text: "Momentum is conserved", clientId, context: { screen: "Topic page" } });
    expect(t.fake.calls.length).toBe(callsBefore);
    expect(parseSse(retry.raw).at(-1)!.event).toBe("done");

    const stored = await t.req<any>("GET", `/api/tutor/conversations/${conv.body.id}`);
    expect(stored.body.messages.map((m: any) => m.role)).toEqual(["user", "assistant", "user", "assistant", "user", "assistant"]);
  });

  it("leaves failed turns out of the next request", async () => {
    const conv = await t.req<any>("POST", "/api/tutor/conversations", { unitId: "WDM11" });
    t.fake.next(() => new Error("network down"));
    const failed = await t.req("POST", `/api/tutor/conversations/${conv.body.id}/messages`, { text: "Explain Kruskal", clientId: uuid(), context: { screen: "D1" } });
    expect(parseSse(failed.raw).at(-1)!.event).toBe("error");
    t.fake.next("Kruskal's algorithm adds the shortest arc that does not make a cycle.");
    await t.req("POST", `/api/tutor/conversations/${conv.body.id}/messages`, { text: "Explain Kruskal again", clientId: uuid(), context: { screen: "D1" } });
    const msgs = (t.fake.calls.at(-1)!.params as any).messages;
    expect(msgs.map((m: any) => m.role)).toEqual(["user", "system"]);
  });
});

describe("sessions and papers", () => {
  it("summarises a session from its record when AI is off", async () => {
    const t2 = await makeTestApp({ ai: false });
    const s = await t2.req<any>("POST", "/api/sessions", { mode: "practice", unitIds: ["WME01"], topicIds: ["WME01:3"] });
    expect(s.body.title).toMatch(/M1 3/);
    const wrong = await t2.req<any>("POST", "/api/sessions", { mode: "practice", unitIds: ["WME01"], topicIds: ["WME02:1"] });
    expect(wrong.status).toBe(400);
    const ended = await t2.req<any>("POST", `/api/sessions/${s.body.id}/end`);
    expect(ended.body.status).toBe("completed");
    expect(ended.body.summary.source).toBe("record");
    const tutor = await t2.req<any>("POST", "/api/tutor/conversations", { subjectId: "business" });
    const reply = await t2.req<any>("POST", `/api/tutor/conversations/${tutor.body.id}/messages`, { text: "hi", clientId: uuid(), context: { screen: "x" } });
    expect(reply.status).toBe(503);
    await t2.close();
  });

  it("uploads a paper, indexes it by hand and opens it in the workspace", async () => {
    const pdf = await PDFDocument.create();
    for (let i = 0; i < 4; i++) pdf.addPage([595.28, 841.89]);
    const bytes = Buffer.from(await pdf.save());
    const mp = multipart({ kind: "question_paper", unitId: "WDM11", series: "June", year: "2024", isOfficial: "true" }, { name: "d1.pdf", type: "application/pdf", data: bytes });
    const up = await t.app.inject({ method: "POST", url: "/api/resources", payload: mp.payload, headers: { ...mp.headers, cookie: t.cookie, "x-ial-client": "1" } });
    expect(up.statusCode).toBe(200);
    const res = up.json();
    expect(res.title).toBe("D1 June 2024 question paper");
    const q = await t.req<any>("POST", `/api/resources/${res.id}/questions`, { questionNumber: "1", title: "Bubble sort passes", marks: 6, pageStart: 2, pageEnd: 3, topicId: "WDM11:1.2" });
    expect(q.status).toBe(200);
    expect(q.body.source).toBe("official");
    const outOfRange = await t.req<any>("POST", `/api/resources/${res.id}/questions`, { questionNumber: "2", title: "x", marks: 6, pageStart: 4, pageEnd: 9 });
    expect(outOfRange.status).toBe(400);
    const doc = await t.req<any>("POST", "/api/documents", { kind: "paper", resourceId: res.id, mode: "timed", timeLimitSec: 5400 });
    expect(doc.body.pages.length).toBe(4);
    expect(doc.body.pages[1].questionId).toBe(q.body.id);
    expect(doc.body.questions[0].contentMd).toBeNull();
    const set = await t.req<any>("POST", "/api/documents", { kind: "questions", questionIds: [q.body.id], mode: "practice" });
    expect(set.body.pages.map((p: any) => `${p.kind}:${p.pdfPage ?? ""}`)).toEqual(["pdf:2", "pdf:3", "lined:"]);
  });

  it("builds practice sets and explains when nothing matches", async () => {
    const none = await t.req<any>("POST", "/api/practice", { unitIds: ["WFM03"], count: 5 });
    expect(none.status).toBe(404);
    expect(none.body.code).toBe("no_questions");
    const weak = await t.req<any>("POST", "/api/practice", { unitIds: ["WFM03"], count: 5, weakTopics: true });
    expect(weak.body.code).toBe("no_weak_topics");
    const some = await t.req<any>("POST", "/api/practice", { unitIds: ["WST01"], count: 2 });
    expect(some.status).toBe(200);
    expect(some.body.questions.length).toBe(2);
  });
});

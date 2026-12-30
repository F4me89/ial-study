import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { PDFDocument } from "pdf-lib";
import { files, questions, resources } from "../../src/server/db/schema";
import type { TopicalPdf, TopicalSet } from "@shared/topical/sets";
import { drawTopical, pairedSet, TOPICAL_BASE, topicalSet, topicalStandIn } from "../fixtures/topical.mjs";
import { makeTestApp, multipart, parseSse, PNG_1PX, type TestApp } from "./helpers";

// The PDFs in these tests are generated (tests/fixtures/topical.mjs): real ones may not be shared.

const NAME = "physics-5-thermal-energy-set-2";
const SET = pairedSet(NAME);
const PAPER = TOPICAL_BASE + SET.paper.path;
const SCHEME = TOPICAL_BASE + SET.scheme.path;
const TOPIC = "WPH15:5.3.125";

let t: TestApp;
let asked: string[] = [];
/** What the site does with an address. Left out: it sends the PDF. */
let site: (url: string) => Buffer | Error | null = () => null;

beforeAll(async () => {
  t = await makeTestApp();
  t.ctx.storage.fetcher = async (url) => {
    asked.push(url);
    const reply = site(url) ?? (await topicalStandIn(url));
    if (reply instanceof Error) throw reply;
    return reply ? { ok: true, status: 200, contentType: "application/pdf", data: new Uint8Array(reply) } : { ok: false, status: 404, contentType: "text/html", data: new Uint8Array() };
  };
});
afterAll(async () => {
  await t.close();
});

const uuid = () => crypto.randomUUID();
/** One of a set's PDFs, as the site sends it. */
const pdfOf = async (set: TopicalSet & { scheme: TopicalPdf }, which: "paper" | "scheme") => (await topicalStandIn(TOPICAL_BASE + set[which].path))!;
const detail = async (name = NAME, topicId: string | null = null) => (await t.req<any>("GET", `/api/booklet?file=${name}${topicId ? `&topicId=${encodeURIComponent(topicId)}` : ""}`)).body;
const download = (name = NAME, topicId: string | null = null) => t.req<any>("POST", "/api/booklet/download", { file: name, topicId });
const onTopic = async (topicId: string) => (await t.req<any[]>("GET", `/api/topical?topicId=${encodeURIComponent(topicId)}`)).body;
const lastPrompt = () => JSON.stringify(t.fake.calls[t.fake.calls.length - 1]!.params);

async function send(url: string, fields: Record<string, string>, file: { name: string; type: string; data: Buffer }) {
  const mp = multipart(fields, file);
  return t.app.inject({ method: "POST", url, payload: mp.payload, headers: { ...mp.headers, cookie: t.cookie, "x-ial-client": "1" } });
}
const upload = (data: Buffer, filename: string, name = NAME) => send("/api/booklet/upload", { file: name }, { name: filename, type: "application/pdf", data });
/** Different bytes each time, because files are stored by their content. */
const uploadImage = async (n: number): Promise<string> => (await send("/api/files", {}, { name: "crop.png", type: "image/png", data: Buffer.concat([PNG_1PX, Buffer.from([9, n])]) })).json().id;

const marking = (awarded: number, available: number) => ({
  marksAvailable: available,
  marksAwarded: awarded,
  resultLabel: "partially_correct",
  confidence: "high",
  uncertainty: "",
  levelAwarded: "",
  parts: [],
  whatWasCorrect: ["Used the right equation"],
  whatWasIncorrect: [],
  marksLost: [],
  criteriaApplied: "The mark scheme printed in the set",
  howToImprove: [],
  modelAnswer: "",
  examAdvice: [],
  mistakes: [],
  flashcards: [],
});

describe("question sets by topic", () => {
  it("are listed on the topics they have questions on, and on the topics above", async () => {
    const here = await onTopic(TOPIC);
    expect(here.find((s) => s.name === NAME)).toEqual({ name: NAME, title: "Thermal Energy (set 2)", mb: 0.1, here: 2, marked: null });
    expect(here.map((s) => s.here)).toEqual([...here.map((s) => s.here)].sort((a, b) => b - a));
    expect((await onTopic("WPH15:5.3")).find((s) => s.name === NAME)).toMatchObject({ here: 4 });
    // Subjects stay apart, and a topic without questions has no sets.
    expect((await onTopic("WCH14:12")).every((s) => s.name.startsWith("chemistry-"))).toBe(true);
    expect((await onTopic("WMA11:1")).every((s) => s.name.startsWith("pure-"))).toBe(true);
    expect((await onTopic("WBI12:3")).every((s) => s.name.startsWith("biology-"))).toBe(true);
    expect(await onTopic("WFM03:9")).toEqual([]);
    expect(await onTopic("WPH15:nothing")).toEqual([]);
  });

  it("say what they are before they are opened", async () => {
    expect(await detail(NAME, TOPIC)).toEqual({
      source: "topical",
      file: NAME,
      name: NAME,
      title: "Thermal Energy (set 2)",
      mb: 0.1,
      url: PAPER,
      pdfs: [
        { name: "question paper", url: PAPER, stored: false },
        { name: "mark scheme", url: SCHEME, stored: false },
      ],
      fileId: null,
      size: null,
      unitId: "WPH15",
      topicId: TOPIC,
      stored: false,
      ready: false,
      changed: false,
      documentId: null,
      skipped: [],
      questions: [],
    });
    expect((await t.req("GET", "/api/booklet?file=physics-9-nothing")).status).toBe(404);
    expect((await t.req("POST", "/api/booklet/remove", { file: NAME })).status).toBe(404);
  });

  it("keep the PDF that arrived when the other one fails, and fetch only what is missing next time", async () => {
    site = (url) => (url === SCHEME ? new Error("Load failed") : null);
    const failed = await download();
    expect(failed.status).toBe(502);
    expect(failed.body.error).toContain(`Could not download ${NAME}-mark-scheme.pdf from physicsandmathstutor.com (Load failed)`);
    expect(failed.body.error).toContain("save it to Files, then upload it here");
    expect(failed.body.error).not.toMatch(/Pearson|relay/);
    expect(asked.sort()).toEqual([SCHEME, PAPER].sort());
    expect(await detail()).toMatchObject({ stored: false, ready: false, pdfs: [{ stored: true }, { stored: false }], questions: [] });
    site = () => Buffer.from("<html>Not here any more</html>");
    expect((await download()).body.error).toContain(`physicsandmathstutor.com did not return ${NAME}-mark-scheme.pdf (the reply was not a PDF)`);

    site = () => null;
    asked = [];
    const res = await download(NAME, TOPIC);
    expect(res.status, res.raw).toBe(200);
    expect(asked).toEqual([SCHEME]);
    expect(res.body).toMatchObject({ stored: true, ready: true, changed: false, unitId: "WPH15", topicId: TOPIC, size: SET.paper.bytes + SET.scheme.bytes, pdfs: [{ stored: true }, { stored: true }] });
    await download();
    expect(asked).toHaveLength(1);
  });

  it("open as one document, with each question's marks, topics and place", async () => {
    const d = await detail(NAME, TOPIC);
    expect(d.questions.map((q: any) => [q.number, q.marks, q.page, q.here, q.stars, q.latest])).toEqual([
      ["1", 5, 1, false, null, null],
      ["2", 6, 1, true, null, null],
      ["3", 7, 2, true, null, null],
      ["4", 10, 3, false, null, null],
    ]);
    // Opened from the topic above, or from nowhere, every question counts as on the topic.
    for (const from of ["WPH15:5.3", null]) expect((await detail(NAME, from)).questions.every((q: any) => q.here)).toBe(true);
    const doc = (await t.req<any>("GET", `/api/documents/${d.documentId}`)).body;
    expect(doc.document).toMatchObject({ kind: "booklet", title: "Thermal Energy (set 2)", unitId: "WPH15", status: "in_progress" });
    expect(doc.resource).toMatchObject({ booklet: NAME, isOfficial: false });
    expect(doc.pages.map((p: any) => [p.pdfPage, p.fileId, p.width, p.height])).toEqual([1, 2, 3, 4].map((n) => [n, SET.paper.sha256, 597.6, 842.4]));
    expect(doc.questions[2]).toMatchObject({ source: "topical", marks: 7, title: "Thermal Energy (set 2) Q3", unitId: "WPH15", topicId: TOPIC, pageStart: 2, pageEnd: 3 });
    expect(doc.questions[2].layout).toEqual({
      order: 2,
      stars: null,
      section: null,
      parts: SET.questions[2].at.map(([page, top, bottom]: number[]) => ({ page, top, bottom })),
      answers: [],
      solutions: SET.questions[2].answer.map(([page, y0, y1]: number[]) => ({ page, x0: 51, x1: 546, y0, y1 })),
      covers: [],
      solutionFileId: SET.scheme.sha256,
    });
    // Both files know where the bytes came from, so backups leave them out.
    for (const [id, sourceUrl, pageCount] of [[SET.paper.sha256, PAPER, 4], [SET.scheme.sha256, SCHEME, 2]] as const)
      expect(t.db.select().from(files).where(eq(files.id, id)).get()).toMatchObject({ sourceUrl, pageCount });
    expect((await onTopic(TOPIC)).find((s) => s.name === NAME)).toMatchObject({ here: 2, marked: 0 });
    expect((await t.req("POST", "/api/booklet/index", { file: NAME, fileId: SET.paper.sha256, pages: [{ width: 598, height: 842 }], questions: [] })).status).toBe(400);
  });

  it("keep their questions apart from past papers, practice sets, exams and the unit's count", async () => {
    const totals = async () => ({
      bank: (await t.req<any>("GET", "/api/questions?unitId=WPH15")).body.total,
      topic: (await t.req<any>("GET", `/api/topics/${encodeURIComponent(TOPIC)}`)).body.questionCount,
    });
    const listed = await t.req<any>("GET", "/api/questions?unitId=WPH15&source=topical");
    expect(listed.body.total).toBe(4);
    const now = await totals();
    t.db.update(questions).set({ archived: true }).where(eq(questions.source, "topical")).run();
    expect(await totals()).toEqual(now);
    t.db.update(questions).set({ archived: false }).where(eq(questions.source, "topical")).run();
    expect((await t.req<any>("GET", "/api/questions?unitId=WPH15")).body.questions.some((q: any) => q.source === "topical")).toBe(false);
    const practice = await t.req<any>("POST", "/api/practice", { unitIds: ["WPH15"], topicIds: [TOPIC], count: 20 });
    if (practice.status === 200) expect(practice.body.questions.some((q: any) => q.source === "topical")).toBe(false);
    const id = listed.body.questions[0].id;
    expect((await t.req<any>("GET", `/api/questions/${id}`)).body).toMatchObject({ resource: { booklet: NAME, fromPearson: false }, documentId: (await detail()).documentId });
    expect((await t.req("POST", "/api/documents", { kind: "questions", questionIds: [id], mode: "practice" })).status).toBe(400);
    expect((await t.req("POST", "/api/attempts", { questionId: id, typedAnswer: "3" })).status).toBe(400);
    expect((await t.req<any[]>("GET", "/api/resources?subjectId=physics")).body.some((r) => r.title === "Thermal Energy (set 2)")).toBe(false);
    expect((await t.req<any[]>("GET", "/api/booklets")).body).toEqual([]);
  });

  it("let the student mark an answer, which counts towards the question's own topic", async () => {
    const d = await detail();
    const q = d.questions[1];
    const made = await t.req<any>("POST", `/api/documents/${d.documentId}/answers`, { questionId: q.id, pageIds: [], imageFileIds: [], selfMark: "partly" });
    expect(made.status, made.raw).toBe(200);
    expect(made.body).toMatchObject({ status: "marked", selfMark: "partly", markedBy: "student", score: 0.5, marksAvailable: 6 });
    expect((await t.req<any>("GET", `/api/topics/${encodeURIComponent(TOPIC)}`)).body.progress).toMatchObject({ attemptsCount: 1, recentAccuracy: 0.5 });
    expect((await onTopic(TOPIC)).find((s) => s.name === NAME)).toMatchObject({ here: 2, marked: 1 });
    expect((await t.req<any>("GET", `/api/documents/${d.documentId}`)).body.document.status).toBe("in_progress");
    const documents = async (subject: string) => (await t.req<any[]>("GET", `/api/documents?subjectId=${subject}`)).body;
    expect((await documents("physics")).find((x) => x.id === d.documentId)).toMatchObject({ kind: "booklet", bookletSource: "topical", marked: 1, marksAwarded: 0 });
    expect(await documents("chemistry")).toEqual([]);
  });

  it("file a question that belongs to another unit under that unit", async () => {
    const res = await download("physics-4-momentum-set-2", "WPH14:4.3");
    expect(res.status, res.raw).toBe(200);
    // The set is for Unit 4, and four of its nine questions are on Unit 1's momentum and moments.
    expect(res.body.questions.map((q: any) => q.here)).toEqual([true, true, false, false, true, true, true, false, false]);
    const rows = t.db.select().from(questions).where(eq(questions.resourceId, t.db.select().from(resources).where(eq(resources.catalogueKey, "topical:physics-4-momentum-set-2")).get()!.id)).all();
    expect(rows.find((q) => q.questionNumber === "4")).toMatchObject({ unitId: "WPH11", topicId: "WPH11:1.3.14", extraTopicIds: ["WPH11:1.3.13"] });
    await t.req("POST", `/api/documents/${res.body.documentId}/answers`, { questionId: rows.find((q) => q.questionNumber === "3")!.id, pageIds: [], imageFileIds: [], selfMark: "right" });
    expect((await t.req<any>("GET", `/api/topics/${encodeURIComponent("WPH11:1.3.14")}`)).body.progress).toMatchObject({ attemptsCount: 1, recentAccuracy: 1 });
  });

  it("are marked by the AI out of the printed marks, against the set's mark scheme", async () => {
    const { documentId, questions: list } = await detail();
    const typed = { questionId: list[2].id, pageIds: [], imageFileIds: [], typedAnswer: "E = 210 kJ" };
    const bare = await t.req<any>("POST", `/api/documents/${documentId}/answers`, typed);
    expect((await t.req<any>("POST", `/api/attempts/${bare.body.id}/mark`)).body.code).toBe("booklet_pictures_missing");
    const [printed, scheme] = [await uploadImage(1), await uploadImage(2)];
    const made = await t.req<any>("POST", `/api/documents/${documentId}/answers`, { ...typed, questionImageIds: [printed], solutionImageIds: [scheme] });
    expect(made.body).toMatchObject({ marksAvailable: 7 });
    t.fake.next(marking(9, 9));
    const marked = await t.req<any>("POST", `/api/attempts/${made.body.id}/mark`);
    expect(marked.status, marked.raw).toBe(200);
    expect(marked.body).toMatchObject({ markSchemeBasis: "printed_scheme", marksAwarded: 7, marksAvailable: 7 });
    expect(lastPrompt()).toContain("Mark this answer out of 7.");
    expect(lastPrompt()).toContain("the mark scheme printed for this question in the set");
    expect(lastPrompt()).not.toMatch(/prints no marks|Trifon Madas \(/);
    expect(lastPrompt().match(/"type":"image"/g)).toHaveLength(2);
    const after = (await t.req<any>("GET", `/api/attempts/${made.body.id}`)).body;
    expect(after).toMatchObject({ booklet: NAME, question: { marks: 7, layout: { questionImages: [printed], solutionImages: [scheme] } } });
    expect(after.question.layout.marksEstimated).toBeUndefined();
    const mine = await t.req<any>("POST", `/api/attempts/${made.body.id}/self-mark`, { mark: "wrong" });
    expect(mine.body).toMatchObject({ score: 0, markedBy: "student", marksAwarded: 7 });
  });

  it("say so when the mark scheme has no answer", async () => {
    const { documentId, questions: list } = await detail();
    const made = await t.req<any>("POST", `/api/documents/${documentId}/answers`, { questionId: list[3].id, pageIds: [], imageFileIds: [], typedAnswer: "8 K", questionImageIds: [await uploadImage(3)], solutionImageIds: [] });
    t.fake.next(marking(4, 10));
    const marked = await t.req<any>("POST", `/api/attempts/${made.body.id}/mark`);
    expect(marked.body).toMatchObject({ markSchemeBasis: "general_criteria", marksAwarded: 4, marksAvailable: 10 });
    expect(lastPrompt()).toContain("The set prints no mark scheme for this question.");
  });

  it("show the tutor the question, and tell it not to give the mark scheme away", async () => {
    const { documentId, questions: list } = await detail();
    const conv = (await t.req<any>("POST", "/api/tutor/conversations", { questionId: list[2].id, unitId: "WPH15" })).body;
    t.fake.next("What does the specific heat capacity tell you?");
    const sent = await t.req("POST", `/api/tutor/conversations/${conv.id}/messages`, { text: "How do I start?", clientId: uuid(), context: { screen: "Topical set", questionId: list[2].id, documentId } });
    expect(parseSse(sent.raw).some((e) => e.event === "done"), sent.raw).toBe(true);
    expect(lastPrompt()).toContain("a set by topic, collected by Physics & Maths Tutor");
    expect(lastPrompt()).toContain("Do not reveal it unless");
  });

  it("export only the pages written on", async () => {
    const { documentId } = await detail();
    const get = () => t.app.inject({ method: "GET", url: `/api/documents/${documentId}/export.pdf`, headers: { cookie: t.cookie } });
    expect((await get()).statusCode).toBe(400);
    const page = (await t.req<any>("GET", `/api/documents/${documentId}`)).body.pages[1];
    const stroke = { id: uuid(), pageId: page.id, tool: "pen", color: "#1d4ed8", width: 2, points: "60,500,0.5;80,510,0.6;90,505,0.7", createdAt: Date.now() };
    await t.req("POST", "/api/sync", { ops: [{ opId: uuid(), kind: "stroke.add", documentId, ts: Date.now(), stroke }] });
    const out = await get();
    expect(out.statusCode).toBe(200);
    expect((await PDFDocument.load(out.rawPayload)).getPageCount()).toBe(1);
  });

  it("free the space of both PDFs and download again, with everything still there", async () => {
    const before = await detail();
    const removed = await t.req<any>("POST", "/api/booklet/remove", { file: NAME, topicId: TOPIC });
    expect(removed.body).toMatchObject({ stored: false, ready: true, changed: false, documentId: before.documentId, topicId: TOPIC, pdfs: [{ stored: false }, { stored: false }] });
    expect(removed.body.questions.map((q: any) => q.latest?.id)).toEqual(before.questions.map((q: any) => q.latest?.id));
    asked = [];
    const back = await download();
    expect(asked.sort()).toEqual([SCHEME, PAPER].sort());
    expect(back.body).toEqual(before);
  });

  it("take a newer index without losing answers", async () => {
    const before = await detail();
    // As if the set had been opened with an older index: other marks, another topic, another place.
    const res = t.db.select().from(resources).where(eq(resources.catalogueKey, `topical:${NAME}`)).get()!;
    const old = t.db.select().from(questions).where(eq(questions.id, before.questions[2].id)).get()!;
    t.db.update(questions).set({ marks: 3, topicId: "WPH15:5.3.131", layout: { ...old.layout!, parts: [{ page: 2, top: 400, bottom: 700 }] } }).where(eq(questions.id, old.id)).run();
    t.db.update(resources).set({ indexingModel: "topical-2020-01-01" }).where(eq(resources.id, res.id)).run();
    expect(await detail()).toMatchObject({ stored: true, ready: false });
    asked = [];
    const after = await download();
    expect(asked).toEqual([]);
    expect(after.body).toEqual(before);
    // Pictures kept for the AI showed the old place, so they are taken again when needed.
    const { questionImages: _q, solutionImages: _s, ...layout } = old.layout!;
    expect(t.db.select().from(questions).where(eq(questions.id, old.id)).get()).toEqual({ ...old, layout });
  });

  it("take the student's own copies, told apart by their contents or their length", async () => {
    const name = "physics-5-oscillations-set-2";
    const set = pairedSet(name);
    site = () => new Error("Load failed");
    expect((await download(name)).status).toBe(502);
    expect((await upload(Buffer.from("not a pdf"), "x.pdf", name)).statusCode).toBe(400);
    const wrong = await upload(await pdfOf(SET, "paper"), "5.3 Thermal Energy.pdf", name);
    expect(wrong.statusCode).toBe(400);
    expect(wrong.json().error).toContain('That PDF has 4 pages. The question paper of "Oscillations (set 2)" has 5 and its mark scheme has 2.');
    const first = await upload(await pdfOf(set, "scheme"), "anything.pdf", name);
    expect(first.statusCode, first.body).toBe(200);
    expect(first.json()).toMatchObject({ stored: false, ready: false, pdfs: [{ stored: false }, { stored: true }] });
    const second = await upload(await pdfOf(set, "paper"), "anything.pdf", name);
    expect(second.json()).toMatchObject({ stored: true, ready: true, changed: false });
    expect(second.json().questions).toHaveLength(4);
    site = () => null;
  });

  it("tell apart two PDFs of the same length by their names on the site", async () => {
    const name = "physics-2-energy-levels-set-2";
    const set = pairedSet(name);
    expect(set.paper.pages).toBe(set.scheme.pages);
    const other = async (which: "paper" | "scheme") => upload(await drawTopical(set, which, "new edition"), decodeURIComponent(set[which].path.split("/").pop()!), name);
    expect((await other("scheme")).json()).toMatchObject({ stored: false, pdfs: [{ stored: false }, { stored: true }] });
    // Neither is the copy the app knows, so the page asks the student to check.
    expect((await other("paper")).json()).toMatchObject({ stored: true, ready: true, changed: true });
  });

  it("say when the site has replaced a PDF, and still open it", async () => {
    const name = "physics-2-photoelectric-effect-set-2";
    const set = pairedSet(name);
    const newer = await drawTopical(set, "scheme", "new edition");
    site = (url) => (url === TOPICAL_BASE + set.scheme.path ? newer : null);
    expect((await download(name)).body).toMatchObject({ stored: true, ready: true, changed: true });
    site = () => null;
    await t.req("POST", "/api/booklet/remove", { file: name });
    expect((await download(name)).body).toMatchObject({ stored: true, ready: true, changed: false });
  });

  it("use a PDF the student had already uploaded among their own documents", async () => {
    const name = "physics-1-experiment-questions-unit-1-set-2";
    const set = pairedSet(name);
    // The app knows a file by its contents, and the generated ones have other contents than the site's.
    const mine = await pdfOf(set, "paper");
    t.db.insert(files).values({ id: set.paper.sha256, mime: "application/pdf", size: mine.length, originalName: "mine.pdf", storagePath: "", pageCount: set.paper.pages }).run();
    await t.ctx.storage.attach(set.paper.sha256, mine);
    expect(await detail(name)).toMatchObject({ stored: false, ready: false, changed: false, documentId: null, pdfs: [{ stored: true }, { stored: false }] });
    asked = [];
    expect((await download(name)).body).toMatchObject({ stored: true, ready: true, changed: false });
    expect(asked).toEqual([TOPICAL_BASE + set.scheme.path]);
  });
});

describe("a set in one PDF, with the mark scheme at the back", () => {
  // The questions end on page 3, at a height of 333 points. The mark scheme starts there and runs to page 8.
  const NAME = "pure-3-basic-differentiation-older-c3-papers";
  const SET = topicalSet(NAME);
  const PDF = TOPICAL_BASE + SET.paper.path;

  it("downloads once and opens with only the pages that have questions", async () => {
    expect(SET).toMatchObject({ ends: [3, 333], paper: { pages: 8 } });
    expect(SET.scheme).toBeUndefined();
    const mb = Math.round(SET.paper.bytes / 1e5) / 10;
    expect(await detail(NAME)).toMatchObject({ mb, url: PDF, pdfs: [{ name: "PDF", url: PDF, stored: false }], stored: false, ready: false });
    asked = [];
    const res = await download(NAME);
    expect(res.status, res.raw).toBe(200);
    expect(asked).toEqual([PDF]);
    expect(res.body).toMatchObject({ stored: true, ready: true, changed: false, size: SET.paper.bytes, pdfs: [{ name: "PDF", stored: true }], unitId: "WMA13" });
    expect(res.body.questions.map((q: any) => [q.number, q.marks])).toEqual(SET.questions.map((q) => [String(q.n), q.marks]));
    const doc = (await t.req<any>("GET", `/api/documents/${res.body.documentId}`)).body;
    expect(doc.pages.map((p: any) => [p.pdfPage, p.fileId])).toEqual([1, 2, 3].map((n) => [n, SET.paper.sha256]));
  });

  it("hides the mark scheme on the page it shares, and cuts each answer from the same PDF", async () => {
    const doc = (await t.req<any>("GET", `/api/documents/${(await detail(NAME)).documentId}`)).body;
    const layouts = doc.questions.map((q: any) => q.layout);
    const { width, height } = SET.paper;
    expect(layouts.map((l: any) => l.covers)).toEqual([[], [], [], [{ page: 3, x0: 0, y0: 333, x1: width, y1: height }]]);
    layouts.forEach((l: any, i: number) => {
      const q = SET.questions[i]!;
      expect(l.solutionFileId).toBe(SET.paper.sha256);
      expect(l.solutions).toEqual(q.answer.map(([page, y0, y1]) => ({ page, x0: q.x![0], x1: q.x![1], y0, y1 })));
    });
  });

  it("covers nothing when the mark scheme starts on a page of its own", async () => {
    const name = "statistics-1-correlation-and-regression-older-s1-papers";
    expect(topicalSet(name).ends).toEqual([3]);
    const { documentId } = (await download(name)).body;
    const doc = (await t.req<any>("GET", `/api/documents/${documentId}`)).body;
    expect(doc.pages).toHaveLength(3);
    expect(doc.questions.flatMap((q: any) => q.layout.covers)).toEqual([]);
  });

  it("downloads again after it is removed, with the marks still there", async () => {
    const { documentId, questions: list } = await detail(NAME);
    await t.req("POST", `/api/documents/${documentId}/answers`, { questionId: list[0].id, pageIds: [], imageFileIds: [], selfMark: "right" });
    const before = await detail(NAME);
    expect(before.questions[0].latest).toMatchObject({ selfMark: "right" });
    expect((await t.req<any>("POST", "/api/booklet/remove", { file: NAME })).body).toMatchObject({ stored: false, ready: true, pdfs: [{ stored: false }] });
    expect((await download(NAME)).body).toEqual(before);
    // The student's own copy is told by its length, which is that of the whole PDF.
    await t.req("POST", "/api/booklet/remove", { file: NAME });
    const wrong = await upload(await pdfOf(pairedSet("physics-5-thermal-energy-set-2"), "paper"), "x.pdf", NAME);
    expect(wrong.statusCode).toBe(400);
    expect(wrong.json().error).toBe(`That PDF has 4 pages. The PDF of "${SET.title}" has 8. Check that you chose the PDF of this set.`);
    const mine = await upload((await topicalStandIn(PDF))!, "anything.pdf", NAME);
    expect(mine.statusCode, mine.body).toBe(200);
    expect(mine.json()).toEqual(before);
  });

  it("names the printed questions that the app leaves out", async () => {
    const d = await detail("biology-4-natural-selection-evolution-and-speciation-biology-a-set-1");
    expect(d.skipped).toEqual([3]);
  });
});

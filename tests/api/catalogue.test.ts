import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PDFDocument } from "pdf-lib";
import { makeTestApp, type TestApp } from "./helpers";
import { seedPearsonCatalogue } from "../../src/server/services/catalogue";
import type { FileStorage } from "../../src/server/services/storage";
import type { Catalogue } from "../../src/shared/pearson/types";
import catalogueJson from "../../src/shared/pearson/catalogue.json";

// The built-in Pearson catalogue through the API. Pearson is never contacted: the storage's
// downloader is replaced with one that returns blank PDFs with the right number of pages.

const CAT = catalogueJson as unknown as Catalogue;
const maths = CAT.sittings.find((s) => s.unit === "WMA11" && s.ms && s.er && s.questions.some((q) => q.er && q.ms))!;
const literature = CAT.sittings.filter((s) => ["WET03", "WET04"].includes(s.unit) && s.year === 2024 && s.series === "June");
const german = CAT.sittings.find((s) => s.unit === "WGN04" && s.year === 2024 && s.series === "June")!;
const d1 = CAT.sittings.find((s) => s.unit === "WDM11" && s.questions.some((q) => q.as))!;

let t: TestApp;
const fetched: string[] = [];

async function blankPdf(pages: number) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) doc.addPage([595, 842]);
  return new Uint8Array(await doc.save());
}

beforeAll(async () => {
  t = await makeTestApp();
  seedPearsonCatalogue(t.db, { version: "test", base: CAT.base, sittings: [maths, d1, german, ...literature], locked: [{ unit: "WMA11", series: "June", year: 2026 }] });
  const pagesByUrl = new Map([maths, d1, german, ...literature].flatMap((s) => [s.qp, s.ms, s.er].filter((d) => d !== undefined).map((d) => [CAT.base + d.path, d.pages])));
  (t.ctx.storage as FileStorage).fetcher = async (url) => {
    fetched.push(url);
    const pages = pagesByUrl.get(url);
    if (!pages) return { ok: false, status: 404, contentType: "text/html", data: new Uint8Array() };
    return { ok: true, status: 200, contentType: "application/pdf", data: await blankPdf(pages) };
  };
});
afterAll(async () => {
  await t.close();
});

const paperOf = async (unitId: string) => {
  const list = await t.req<any[]>("GET", `/api/resources?unitId=${unitId}`);
  return list.body.find((r: any) => r.kind === "question_paper");
};

describe("Pearson catalogue", () => {
  it("lists official papers with their mark scheme, report and device status", async () => {
    const qp = await paperOf("WMA11");
    expect(qp).toMatchObject({ isOfficial: true, stored: false, questionCount: maths.questions.length, catalogueKey: `pearson:${maths.qp.file}` });
    expect(qp.markSchemeId).toBeTruthy();
    expect(qp.examinerReportId).toBeTruthy();
    const info = await t.req<any>("GET", "/api/catalogue");
    expect(info.body).toMatchObject({ version: "test", locked: [{ unit: "WMA11", series: "June", year: 2026 }] });
    const study = await t.req<any[]>("GET", "/api/resources?subjectId=mathematics&studyOnly=1");
    expect(study.body.some((r: any) => r.unitId === "WMA11")).toBe(true);
  });

  it("downloads a paper for offline use once", async () => {
    const qp = await paperOf("WMA11");
    const first = await t.req<any>("POST", `/api/files/${qp.fileId}/download`);
    expect(first.body).toMatchObject({ stored: true, downloaded: true });
    const again = await t.req<any>("POST", `/api/files/${qp.fileId}/download`);
    expect(again.body).toMatchObject({ stored: true, downloaded: false });
    expect(fetched.filter((u) => u === CAT.base + maths.qp.path)).toHaveLength(1);
    expect((await paperOf("WMA11")).stored).toBe(true);
    const file = await t.app.inject({ method: "GET", url: `/api/files/${qp.fileId}`, headers: { cookie: t.cookie } });
    expect(file.statusCode).toBe(200);
    expect(file.rawPayload.subarray(0, 5).toString("latin1")).toBe("%PDF-");
  });

  it("keeps catalogue documents when asked to delete them", async () => {
    const qp = await paperOf("WMA11");
    const res = await t.req<any>("DELETE", `/api/resources/${qp.id}`);
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/part of the built-in catalogue/);
  });

  it("puts official questions in the question bank with their examiner report pages", async () => {
    const list = await t.req<any>("GET", "/api/questions?unitId=WMA11&source=official&limit=200");
    expect(list.body.total).toBe(maths.questions.length);
    const n = maths.questions.find((q) => q.er && q.ms)!;
    const row = list.body.questions.find((q: any) => q.questionNumber === n.n);
    const detail = await t.req<any>("GET", `/api/questions/${row.id}`);
    expect(detail.body.resource.fromPearson).toBe(true);
    expect(detail.body.markScheme).toMatchObject({ pageStart: n.ms![0], pageEnd: n.ms![1] });
    expect(detail.body.examinerReport).toMatchObject({ pageStart: n.er![0], pageEnd: n.er![1] });
  });

  it("marks a typed answer against the paper and the mark scheme", async () => {
    const list = await t.req<any>("GET", "/api/questions?unitId=WMA11&source=official&limit=200");
    const n = maths.questions.find((q) => q.er && q.ms)!;
    const row = list.body.questions.find((q: any) => q.questionNumber === n.n);
    const typed = await t.req<any>("POST", "/api/attempts", { questionId: row.id, typedAnswer: "x = 3" });
    t.fake.next({
      marksAvailable: n.marks,
      marksAwarded: 1,
      resultLabel: "partially_correct",
      confidence: "high",
      uncertainty: "",
      levelAwarded: "",
      parts: [],
      whatWasCorrect: [],
      whatWasIncorrect: [],
      marksLost: [],
      criteriaApplied: "Official mark scheme",
      howToImprove: [],
      modelAnswer: "x = 3",
      examAdvice: [],
      mistakes: [],
      flashcards: [],
    });
    const before = t.fake.calls.length;
    const res = await t.req<any>("POST", `/api/attempts/${typed.body.id}/mark`);
    expect(res.status).toBe(200);
    const call = t.fake.calls.slice(before).find((c) => JSON.stringify(c.params).includes("Mark scheme pages"));
    expect(call).toBeDefined();
    const titles = ((call!.params.messages as any[])[0].content as any[]).filter((b) => b.type === "document").map((b) => b.title);
    expect(titles).toEqual([expect.stringMatching(/^Question /), expect.stringMatching(/^Mark scheme pages/)]);
    expect(res.body.markingBasis ?? res.body.basis ?? "official").toBe("official");
  });

  it("lists a topic's official questions by year and marks, with the PDFs they need", async () => {
    // A question that covers two topics is listed under both, and counted in both.
    const n = maths.questions.find((q) => q.topic && q.extra?.length && q.ms)!;
    for (const topicId of [n.topic!, n.extra![0]]) {
      const url = `/api/questions?topicId=${encodeURIComponent(topicId)}&source=official`;
      const byYear = (await t.req<any>("GET", `${url}&sort=year`)).body;
      expect(byYear.questions.map((q: any) => q.questionNumber)).toContain(n.n);
      expect((await t.req<any>("GET", `/api/topics/${encodeURIComponent(topicId)}`)).body.questionCount).toBe(byYear.total);
      expect((await t.req<any>("GET", "/api/units/WMA11")).body.topics.find((x: any) => x.id === topicId).questionCount).toBe(byYear.total);
    }
    const parent = encodeURIComponent(n.topic!.split(".")[0]);
    const marks = async (sort: string) => (await t.req<any>("GET", `/api/questions?topicId=${parent}&source=official&sort=${sort}`)).body.questions.map((q: any) => q.marks);
    const up = await marks("year");
    expect(up.length).toBeGreaterThan(1);
    expect(up).toEqual([...up].sort((a, b) => a - b));
    expect(await marks("marks")).toEqual([...up].sort((a, b) => b - a));

    const { files } = (await t.req<any>("GET", `/api/topics/${parent}/files`)).body;
    // The question paper and the mark scheme. The examiner report is not needed offline.
    expect(files).toHaveLength(2);
    expect(files.every((f: any) => f.size > 0)).toBe(true);
    for (const f of files) await t.req("POST", `/api/files/${f.id}/download`);
    expect((await t.req<any>("GET", `/api/topics/${parent}/files`)).body.files.every((f: any) => f.stored)).toBe(true);
  });

  it("gives Decision Mathematics questions their answer book pages to write on", async () => {
    const q = d1.questions.find((x) => x.as)!;
    const list = await t.req<any>("GET", "/api/questions?unitId=WDM11&limit=200");
    const row = list.body.questions.find((x: any) => x.questionNumber === q.n);
    expect(row.answerPageStart).toBe(q.as);
    const doc = await t.req<any>("POST", "/api/documents", { kind: "questions", questionIds: [row.id], mode: "practice" });
    expect(doc.status).toBe(200);
    const pages = doc.body.pages as any[];
    const book = pages.filter((p) => /answer book/.test(p.label));
    expect(book.map((p) => p.pdfPage)).toEqual(Array.from({ length: q.ae! - q.as! + 1 }, (_, i) => q.as! + i));
    expect(pages.some((p) => p.kind === "lined")).toBe(false);

    // A whole paper maps answer-book pages to their question too.
    const paper = await paperOf("WDM11");
    const full = await t.req<any>("POST", "/api/documents", { kind: "paper", resourceId: paper.id, mode: "practice" });
    const onBook = (full.body.pages as any[]).find((p) => p.pdfPage === q.as);
    expect(onBook.questionId).toBe(row.id);
  });

  it("adds the poem from the source booklet to a Literature question, with a page to write on", async () => {
    const sitting = literature.find((s) => s.unit === "WET04")!;
    const q = sitting.questions.find((x) => x.as && x.ae! > x.as)!;
    const list = await t.req<any>("GET", "/api/questions?unitId=WET04&limit=200");
    const row = list.body.questions.find((x: any) => x.questionNumber === q.n);
    expect((await t.req<any>("GET", `/api/questions/${row.id}`)).body.sourcePages).toEqual({ name: "source booklet", start: q.as, end: q.ae });
    const doc = await t.req<any>("POST", "/api/documents", { kind: "questions", questionIds: [row.id], mode: "practice" });
    const pages = doc.body.pages as any[];
    expect(pages.map((p) => p.pdfPage ?? p.kind)).toEqual([q.ps, ...Array.from({ length: q.ae! - q.as! + 1 }, (_, i) => q.as! + i), "lined"]);
    expect(pages[1].label).toBe(`Q${q.n} source booklet p.${q.as}`);
  });

  it("leaves the listening section out of a German paper", async () => {
    const first = Math.min(...german.questions.map((q) => q.ps));
    expect(first).toBeGreaterThan(5);
    const paper = await paperOf("WGN04");
    const doc = (await t.req<any>("POST", "/api/documents", { kind: "paper", resourceId: paper.id, mode: "timed", durationMinutes: 105 })).body;
    expect(doc.pages[0]).toMatchObject({ label: `Page ${first}`, pdfPage: first });
    expect(doc.pages).toHaveLength(german.qp.pages - first + 1);
    // The questions about the reading texts keep their pages, although question 8 needs the texts too.
    const on = (page: number) => doc.pages.find((p: any) => p.pdfPage === page).questionId;
    const id = (n: string) => doc.questions.find((x: any) => x.questionNumber === n).id;
    for (const q of german.questions.slice(0, 4)) expect(on(q.ps), q.n).toBe(id(q.n));
  });

  it("shows the reading texts with question 8 of German Unit 4", async () => {
    const q = german.questions.find((x) => x.n === "8")!;
    const list = await t.req<any>("GET", "/api/questions?unitId=WGN04&limit=200");
    const row = list.body.questions.find((x: any) => x.questionNumber === "8");
    expect((await t.req<any>("GET", `/api/questions/${row.id}`)).body.sourcePages).toEqual({ name: "reading texts", start: q.as, end: q.ae });
    const doc = await t.req<any>("POST", "/api/documents", { kind: "questions", questionIds: [row.id], mode: "practice" });
    expect(doc.body.pages.map((p: any) => p.label)).toContain(`Q8 reading texts p.${q.as}`);

    // One topic, text or film: the reading questions stay, and only its two essays show.
    expect(list.body.questions).toHaveLength(28);
    await t.req("PATCH", "/api/units/WGN04", { selectedOption: "BA" });
    const shown = (await t.req<any>("GET", "/api/questions?unitId=WGN04&limit=200")).body.questions.map((x: any) => x.questionNumber).sort();
    expect(shown).toEqual(["17(a)", "17(b)", "5", "6", "7", "8"]);
    expect(await t.req<any>("PATCH", "/api/units/WGN04", { selectedOption: "BA,AL" })).toMatchObject({ status: 400 });
    await t.req("PATCH", "/api/units/WGN04", { selectedOption: null });
  });

  it("shows only questions on the set texts the student chose", async () => {
    const shown = async (unit: string) => (await t.req<any>("GET", `/api/questions?unitId=${unit}&limit=200`)).body.questions.map((x: any) => Number(x.questionNumber)).sort((a: number, b: number) => a - b);
    // Nothing is chosen for the student. Until they choose, every question shows.
    const units = (await t.req<any>("GET", "/api/curriculum")).body.subjects.find((s: any) => s.id === "english-literature").units;
    expect(units.map((u: any) => u.selectedOption)).toEqual([null, null, null, null]);
    expect(await shown("WET03")).toHaveLength(9);

    await t.req("PATCH", "/api/units/WET03", { selectedOption: "GE,MK" });
    expect(await shown("WET03")).toEqual([1, 2, 3]);
    await t.req("PATCH", "/api/units/WET03", { selectedOption: "NL,HT" });
    expect(await shown("WET03")).toEqual([1, 6, 7]);
    const warnings = async () => (await t.req<any>("GET", "/api/curriculum")).body.warnings.filter((w: string) => w.startsWith("English Literature"));
    expect(await warnings()).toEqual([]);
    await t.req("PATCH", "/api/units/WET03", { selectedOption: "NL,WH" });
    expect(await warnings()).toEqual(["English Literature: Unit 3: the two prose texts must come from the same theme."]);
    expect(await t.req<any>("PATCH", "/api/units/WET03", { selectedOption: "NL,HT,FR" })).toMatchObject({ status: 400 });
    await t.req("PATCH", "/api/units/WET03", { selectedOption: null });

    await t.req("PATCH", "/api/units/WET04", { selectedOption: "KL,RO" });
    expect(await shown("WET04")).toEqual([7, 8, 11, 12]);
    await t.req("PATCH", "/api/units/WET04", { selectedOption: null });
  });
});

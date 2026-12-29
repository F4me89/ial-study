import { describe, expect, it } from "vitest";
import { and, eq, sql } from "drizzle-orm";
import { PDFDocument } from "pdf-lib";
import { openDb } from "../../src/server/db/client";
import { files, questions, resources, topics } from "../../src/server/db/schema";
import { catalogueInfo, catalogueNeedsSeeding, seedPearsonCatalogue } from "../../src/server/services/catalogue";
import { FetchFailure, FileStorage, type BlobBackend, type Fetcher } from "../../src/server/services/storage";
import { listQuestions } from "../../src/server/services/questions";
import { sha256 } from "../../src/server/lib/ids";
import { HttpError } from "../../src/server/lib/http";
import { SUBJECTS, flattenUnitTopics } from "../../src/shared/curriculum";
import { HISTORY_OPTIONS } from "../../src/shared/curriculum/history-options";
import { CATALOGUE_VERSION } from "../../src/shared/pearson/version";
import type { Catalogue, CatalogueSitting } from "../../src/shared/pearson/types";
import catalogueJson from "../../src/shared/pearson/catalogue.json";

const MIGRATIONS = new URL("../../drizzle", import.meta.url).pathname;
const CATALOGUE = catalogueJson as unknown as Catalogue;
const count = (db: ReturnType<typeof openDb>, table: typeof resources | typeof questions | typeof files) => db.select({ n: sql<number>`count(*)` }).from(table).get()!.n;

/** A small catalogue made from real entries: a maths paper and a History paper. */
function fixture(version = CATALOGUE_VERSION): Catalogue {
  const maths = CATALOGUE.sittings.find((s) => s.unit === "WMA11" && s.ms && s.er && s.questions.length > 5)!;
  const history = CATALOGUE.sittings.find((s) => s.unit === "WHI01" && s.option === "1D" && s.questions.length > 0)!;
  return { version, base: CATALOGUE.base, sittings: [maths, history], locked: [{ unit: "WMA11", series: "June", year: 2026 }] };
}

const docsOf = (s: CatalogueSitting) => [s.qp, s.ms, s.er].filter(Boolean).length;

async function pdf(pages: number) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) doc.addPage([595, 842]);
  return new Uint8Array(await doc.save());
}

function memoryBackend() {
  const blobs = new Map<string, Uint8Array>();
  const backend: BlobBackend = {
    async write(id, _mime, data) {
      blobs.set(id, data);
      return `mem:${id}`;
    },
    async read(path) {
      return blobs.get(path.replace(/^mem:/, "")) ?? null;
    },
    async remove(path) {
      blobs.delete(path.replace(/^mem:/, ""));
    },
  };
  return { backend, blobs };
}

describe("the shipped Pearson catalogue", () => {
  const units = new Map(SUBJECTS.flatMap((s) => s.units).map((u) => [u.id, u]));
  const topicIds = new Map([...units.values()].map((u) => [u.id, new Set(flattenUnitTopics(u).map((t) => t.id))]));

  it("matches its version module and points only at Pearson's public files", () => {
    expect(CATALOGUE.version).toBe(CATALOGUE_VERSION);
    expect(CATALOGUE.base).toBe("https://qualifications.pearson.com");
    expect(CATALOGUE.sittings.length).toBeGreaterThan(600);
    for (const s of CATALOGUE.sittings) {
      for (const d of [s.qp, s.ms, s.er]) {
        if (!d) continue;
        expect(d.path).toMatch(/^\/content\/dam\/pdf\//);
        expect(d.path).not.toMatch(/\s/);
        expect(d.sha256).toMatch(/^[0-9a-f]{64}$/);
        expect(d.pages).toBeGreaterThan(0);
      }
    }
  });

  it("holds page indexes and topics that fit the papers and the curriculum", () => {
    let total = 0;
    for (const s of CATALOGUE.sittings) {
      const unit = units.get(s.unit);
      expect(unit, s.unit).toBeDefined();
      if (s.unit.startsWith("WHI")) expect(HISTORY_OPTIONS[s.unit].some((o) => o.code === s.option), `${s.unit} ${s.option}`).toBe(true);
      const numbers = new Set<string>();
      for (const q of s.questions) {
        const where = `${s.qp.file} Q${q.n}`;
        expect(numbers.has(q.n), where).toBe(false);
        numbers.add(q.n);
        expect(q.marks, where).toBeGreaterThan(0);
        expect(1 <= q.ps && q.ps <= q.pe && q.pe <= s.qp.pages, where).toBe(true);
        if (q.as != null) expect(1 <= q.as && q.as <= (q.ae ?? q.as) && (q.ae ?? q.as) <= s.qp.pages, where).toBe(true);
        if (q.ms) expect(s.ms && 1 <= q.ms[0] && q.ms[0] <= q.ms[1] && q.ms[1] <= s.ms.pages, where).toBeTruthy();
        if (q.er) expect(s.er && 1 <= q.er[0] && q.er[0] <= q.er[1] && q.er[1] <= s.er.pages, where).toBeTruthy();
        for (const t of [q.topic, ...(q.extra ?? [])]) if (t) expect(topicIds.get(s.unit)!.has(t), `${where} ${t}`).toBe(true);
        if (q.parts?.length) expect(q.parts.reduce((a, [, m]) => a + m, 0), where).toBe(q.marks);
        total++;
      }
    }
    expect(total).toBeGreaterThan(3500);
  });

  it("holds no Pearson text: only file names, addresses, numbers and topic ids", () => {
    const strings: string[] = [];
    const walk = (v: unknown) => {
      if (typeof v === "string") strings.push(v);
      else if (Array.isArray(v)) v.forEach(walk);
      else if (v && typeof v === "object") Object.values(v).forEach(walk);
    };
    walk(CATALOGUE);
    for (const s of strings) expect(s.length, s).toBeLessThan(220);
    expect(strings.some((s) => /\s{2,}|marks\)|Total for/.test(s))).toBe(false);
  });

  it("seeds into a fresh database in one go", () => {
    const db = openDb({ dbPath: ":memory:", migrationsDir: MIGRATIONS });
    const started = Date.now();
    const r = seedPearsonCatalogue(db, CATALOGUE);
    expect(Date.now() - started).toBeLessThan(20000);
    expect(r.papers).toBe(CATALOGUE.sittings.length);
    expect(r.questions).toBe(CATALOGUE.sittings.reduce((a, s) => a + s.questions.length, 0));
    expect(count(db, resources)).toBe(CATALOGUE.sittings.reduce((a, s) => a + docsOf(s), 0));
    expect(catalogueNeedsSeeding(db)).toBe(false);
  });
});

describe("seeding the catalogue", () => {
  it("adds linked papers, mark schemes, reports and questions once", () => {
    const db = openDb({ dbPath: ":memory:", migrationsDir: MIGRATIONS });
    expect(catalogueNeedsSeeding(db)).toBe(true);
    const cat = fixture();
    const first = seedPearsonCatalogue(db, cat);
    const [maths, history] = cat.sittings;
    expect(first.questions).toBe(maths.questions.length + history.questions.length);
    expect(count(db, resources)).toBe(docsOf(maths) + docsOf(history));

    const qp = db.select().from(resources).where(eq(resources.catalogueKey, `pearson:${maths.qp.file}`)).get()!;
    expect(qp).toMatchObject({ kind: "question_paper", unitId: "WMA11", isOfficial: true, series: maths.series, year: maths.year, paperCode: "WMA11/01", fileId: maths.qp.sha256 });
    const ms = db.select().from(resources).where(eq(resources.id, qp.markSchemeId!)).get()!;
    expect(ms.catalogueKey).toBe(`pearson:${maths.ms!.file}`);
    expect(qp.examinerReportId).not.toBeNull();
    const file = db.select().from(files).where(eq(files.id, maths.qp.sha256)).get()!;
    expect(file).toMatchObject({ storagePath: "", pageCount: maths.qp.pages, sourceUrl: CATALOGUE.base + maths.qp.path });

    const q1 = db.select().from(questions).where(and(eq(questions.resourceId, qp.id), eq(questions.questionNumber, maths.questions[0].n))).get()!;
    expect(q1).toMatchObject({ source: "official", marks: maths.questions[0].marks, pageStart: maths.questions[0].ps, markSchemeResourceId: ms.id, msPageStart: maths.questions[0].ms?.[0] ?? null });
    expect(q1.title).toBe(`WMA11 ${maths.series} ${maths.year} Q${maths.questions[0].n}`);

    expect(catalogueNeedsSeeding(db)).toBe(false);
    expect(catalogueInfo(db).locked).toEqual([{ unit: "WMA11", series: "June", year: 2026 }]);

    const again = seedPearsonCatalogue(db, cat);
    expect(again).toMatchObject({ documents: 0, questions: 0 });
    expect(count(db, resources)).toBe(docsOf(maths) + docsOf(history));
  });

  it("keeps topics the student changed and adopts a paper the student uploaded", () => {
    const db = openDb({ dbPath: ":memory:", migrationsDir: MIGRATIONS });
    const cat = fixture("old");
    const [maths] = cat.sittings;
    // The student uploaded the same PDF before the catalogue arrived.
    db.insert(files).values({ id: maths.qp.sha256, mime: "application/pdf", size: 10, originalName: "mine.pdf", storagePath: "ab/mine.pdf", pageCount: maths.qp.pages }).run();
    db.insert(resources).values({ id: "mine", kind: "question_paper", unitId: "WMA11", title: "My copy", fileId: maths.qp.sha256 }).run();
    seedPearsonCatalogue(db, cat);
    const adopted = db.select().from(resources).where(eq(resources.id, "mine")).get()!;
    expect(adopted.catalogueKey).toBe(`pearson:${maths.qp.file}`);
    expect(db.select().from(resources).where(eq(resources.fileId, maths.qp.sha256)).all()).toHaveLength(1);
    // Their stored copy stays; the Pearson address is added for later.
    expect(db.select().from(files).where(eq(files.id, maths.qp.sha256)).get()).toMatchObject({ storagePath: "ab/mine.pdf", sourceUrl: CATALOGUE.base + maths.qp.path });

    const q = db.select().from(questions).where(eq(questions.resourceId, "mine")).all()[0];
    const other = db.select({ id: topics.id }).from(topics).where(and(eq(topics.unitId, "WMA11"), eq(topics.kind, "subtopic"))).all().find((t) => t.id !== q.topicId)!;
    db.update(questions).set({ topicId: other.id }).where(eq(questions.id, q.id)).run();
    db.update(questions).set({ erPageStart: null, erPageEnd: null }).where(eq(questions.id, q.id)).run();
    const r = seedPearsonCatalogue(db, { ...cat, version: "new" });
    expect(r.questions).toBe(0);
    const after = db.select().from(questions).where(eq(questions.id, q.id)).get()!;
    expect(after.topicId).toBe(other.id);
    // Missing page links are filled in from the newer catalogue.
    if (maths.questions[0].er) expect(after.erPageStart).toBe(maths.questions[0].er[0]);
  });

  it("corrects topics an earlier catalogue gave, but not ones the student changed", () => {
    const db = openDb({ dbPath: ":memory:", migrationsDir: MIGRATIONS });
    const [maths] = fixture().sittings;
    const code = (id: string) => id.split(":")[1];
    // The earlier catalogue filed two questions under 1.1, the second with 5.2 as well.
    const [a, b, c] = maths.questions;
    const early = [a, b, c].map((q, i) => ({ ...q, topic: "WMA11:1.1", extra: i === 1 ? ["WMA11:5.2"] : undefined, was: undefined }));
    seedPearsonCatalogue(db, { ...fixture("old"), sittings: [{ ...maths, questions: early }] });
    const row = (n: string) => db.select().from(questions).where(eq(questions.questionNumber, n)).get()!;
    db.update(questions).set({ topicId: "WMA11:4.2" }).where(eq(questions.id, row(c.n).id)).run();

    const now = early.map((q, i) => ({ ...q, topic: "WMA11:2.1", extra: ["WMA11:2.2"], was: i === 1 ? ["1.1", "5.2"] : ["1.1"] }));
    const r = seedPearsonCatalogue(db, { ...fixture("new"), sittings: [{ ...maths, questions: now }] });
    expect(r).toMatchObject({ questions: 0, retagged: 2 });
    for (const q of [a, b]) expect([row(q.n).topicId, ...row(q.n).extraTopicIds].map((t) => code(t!))).toEqual(["2.1", "2.2"]);
    expect(row(c.n).topicId).toBe("WMA11:4.2");
    // Running it again changes nothing.
    expect(seedPearsonCatalogue(db, { ...fixture("new"), sittings: [{ ...maths, questions: now }] }).retagged).toBe(0);
  });

  it("shows History questions from the chosen option only", () => {
    const db = openDb({ dbPath: ":memory:", migrationsDir: MIGRATIONS });
    seedPearsonCatalogue(db, fixture());
    const all = listQuestions(db, { unitId: "WHI01" }).total;
    expect(all).toBeGreaterThan(0);
    db.run(sql`update units set selected_option = '1A' where id = 'WHI01'`);
    expect(listQuestions(db, { unitId: "WHI01" }).total).toBe(0);
    expect(listQuestions(db, { unitId: "WHI01", allOptions: true }).total).toBe(all);
    db.run(sql`update units set selected_option = '1D' where id = 'WHI01'`);
    expect(listQuestions(db, { unitId: "WHI01" }).total).toBe(all);
  });
});

describe("official documents from Pearson", () => {
  async function setup(fetcher: Fetcher) {
    const db = openDb({ dbPath: ":memory:", migrationsDir: MIGRATIONS });
    const { backend, blobs } = memoryBackend();
    const storage = new FileStorage(db, backend, fetcher);
    return { db, storage, blobs };
  }

  it("downloads on first read, once, and opens from the device after that", async () => {
    const bytes = await pdf(3);
    const id = sha256(bytes);
    let calls = 0;
    const { db, storage } = await setup(async (url) => {
      calls++;
      expect(url).toBe("https://qualifications.pearson.com/content/dam/pdf/x.pdf");
      return { ok: true, status: 200, contentType: "application/pdf", data: bytes };
    });
    db.insert(files).values({ id, mime: "application/pdf", size: bytes.length, originalName: "x.pdf", storagePath: "", pageCount: 3, sourceUrl: "https://qualifications.pearson.com/content/dam/pdf/x.pdf" }).run();
    expect(await storage.isStored(id)).toBe(false);
    const [a, b] = await Promise.all([storage.read(id), storage.read(id)]);
    expect(calls).toBe(1);
    expect(Buffer.compare(a!.data, Buffer.from(bytes))).toBe(0);
    expect(b!.data.length).toBe(bytes.length);
    expect(await storage.isStored(id)).toBe(true);
    await storage.read(id);
    expect(calls).toBe(1);
  });

  it("explains a failed download instead of pretending", async () => {
    const add = async (storage: FileStorage, db: ReturnType<typeof openDb>) => {
      db.insert(files).values({ id: "f".repeat(64), mime: "application/pdf", size: 1, originalName: "wma11.pdf", storagePath: "", sourceUrl: "https://qualifications.pearson.com/x.pdf" }).run();
      return storage.read("f".repeat(64));
    };
    let s = await setup(async () => ({ ok: false, status: 404, contentType: "text/html", data: new TextEncoder().encode("<html>") }));
    await expect(add(s.storage, s.db)).rejects.toThrow(/Pearson did not return wma11.pdf \(status 404\)/);
    s = await setup(async () => ({ ok: true, status: 200, contentType: "text/html", data: new TextEncoder().encode("<html>login</html>") }));
    await expect(add(s.storage, s.db)).rejects.toThrow(/not a PDF/);
    s = await setup(async () => {
      throw new TypeError("fetch failed");
    });
    const err = await add(s.storage, s.db).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(HttpError);
    expect((err as HttpError).message).toMatch(/Could not download wma11.pdf from Pearson/);
  });

  it("says when the device cannot reach Pearson at all", async () => {
    const { db, storage } = await setup(async () => {
      throw new FetchFailure("Load failed", false);
    });
    db.insert(files).values({ id: "e".repeat(64), mime: "application/pdf", size: 1, originalName: "wbs11.pdf", storagePath: "", sourceUrl: "https://qualifications.pearson.com/x.pdf" }).run();
    const err = (await storage.read("e".repeat(64)).catch((e: unknown) => e)) as HttpError;
    expect(err.message).toMatch(/could not reach Pearson's website to download wbs11.pdf \(Load failed\)/);
    expect(err.message).toMatch(/Upload the PDF/);
    expect(err.code).toBe("download_failed");
  });

  it("takes the student's own copy of a Pearson PDF when the download fails", async () => {
    const original = await pdf(3);
    const id = sha256(original);
    const { db, storage } = await setup(async () => {
      throw new TypeError("blocked");
    });
    db.insert(files).values({ id, mime: "application/pdf", size: 1, originalName: "wma11.pdf", storagePath: "", pageCount: 3, sourceUrl: "https://qualifications.pearson.com/x.pdf" }).run();
    db.insert(resources).values({ id: "r1", kind: "question_paper", title: "X", fileId: id, catalogueKey: "pearson:x.pdf", isOfficial: true }).run();
    // A wrong file is refused by its page count.
    await expect(storage.attach(id, Buffer.from(await pdf(5)))).rejects.toThrow(/has 5 pages, but wma11.pdf has 3/);
    await expect(storage.attach(id, Buffer.from("not a pdf"))).rejects.toThrow(/not a valid PDF/);
    await storage.attach(id, Buffer.from(original));
    expect(await storage.isStored(id)).toBe(true);
    expect((await storage.read(id))!.data.length).toBe(original.length);
    expect(db.select().from(resources).where(eq(resources.id, "r1")).get()!.notes).toBeNull();
  });

  it("an ordinary upload of the same PDF fills in a Pearson document", async () => {
    const original = await pdf(2);
    const id = sha256(original);
    const { db, storage } = await setup(async () => {
      throw new TypeError("blocked");
    });
    db.insert(files).values({ id, mime: "application/pdf", size: 1, originalName: "x.pdf", storagePath: "", pageCount: 2, sourceUrl: "https://qualifications.pearson.com/x.pdf" }).run();
    await storage.save(Buffer.from(original), "x.pdf", "application/pdf");
    expect(await storage.isStored(id)).toBe(true);
  });

  it("keeps a changed file and warns that its pages may have moved", async () => {
    const original = await pdf(2);
    const updated = await pdf(4);
    const id = sha256(original);
    const { db, storage } = await setup(async () => ({ ok: true, status: 200, contentType: "application/pdf", data: updated }));
    db.insert(files).values({ id, mime: "application/pdf", size: 1, originalName: "x.pdf", storagePath: "", sourceUrl: "https://qualifications.pearson.com/x.pdf" }).run();
    db.insert(resources).values({ id: "r1", kind: "question_paper", title: "X", fileId: id, catalogueKey: "pearson:x.pdf", isOfficial: true }).run();
    const f = await storage.read(id);
    expect(f!.data.length).toBe(updated.length);
    expect(db.select().from(resources).where(eq(resources.id, "r1")).get()!.notes).toMatch(/Pearson has updated this document/);
  });
});

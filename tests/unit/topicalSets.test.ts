import { describe, expect, it } from "vitest";
import { SUBJECTS, flattenUnitTopics } from "@shared/curriculum";
import { MAD_BOOKLETS, madBookletName } from "@shared/madasmaths";
import data from "@shared/topical/topical.json";
import { pdfsOf, PMT_HOST, topicalKey, topicalNameFromKey, topicIdsOf, type Band, type TopicalIndex } from "@shared/topical/sets";

const index = data as unknown as TopicalIndex;
const subjectOf = new Map(SUBJECTS.flatMap((s) => s.units.flatMap((u) => [[u.id, s.id] as const, ...flattenUnitTopics(u).map((t) => [`${u.id}:${t.code}`, s.id] as const)])));
const all = index.sets.flatMap((set) => set.questions.map((q) => ({ set, q, at: `${set.name} question ${q.n}` })));

describe("the index of question sets by topic", () => {
  it("has 557 sets, each with a name of its own", () => {
    expect(index.sets).toHaveLength(557);
    const count = (id: string) => index.sets.filter((s) => subjectOf.get(s.unit) === id).length;
    expect(Object.fromEntries(SUBJECTS.map((s) => [s.id, count(s.id)]).filter(([, n]) => n))).toEqual({ mathematics: 167, "further-mathematics": 63, biology: 211, physics: 65, chemistry: 51 });
    const names = index.sets.map((s) => s.name);
    expect(new Set(names).size).toBe(names.length);
    const taken = new Set(MAD_BOOKLETS.flatMap((b) => [b.file, madBookletName(b)]));
    for (const n of names) {
      expect(n).toMatch(/^[a-z0-9-]{5,120}$/);
      expect(taken.has(n), n).toBe(false);
      expect(topicalNameFromKey(topicalKey({ name: n }))).toBe(n);
    }
    expect(topicalNameFromKey("madasmaths:basic_topics/various/surds.pdf")).toBeNull();
    // Two sets of one unit never show under the same title.
    expect(new Set(index.sets.map((s) => `${s.unit} ${s.title}`)).size).toBe(names.length);
  });

  it("points at PDFs on the site, each once, with the checksum that names the file", () => {
    expect(new URL(index.base)).toMatchObject({ protocol: "https:", hostname: PMT_HOST });
    const pdfs = index.sets.flatMap(pdfsOf);
    expect(new Set(pdfs.map((p) => p.sha256)).size).toBe(pdfs.length);
    expect(new Set(pdfs.map((p) => p.path)).size).toBe(pdfs.length);
    for (const p of pdfs) {
      expect(new URL(index.base + p.path).href, p.path).toBe(index.base + p.path);
      expect(p.path).toMatch(/^(Biology|Chemistry|Physics|Maths)\/A-level\/(\S+\/)?Edexcel[A-Za-z0-9-]*\/\S+\.pdf$/);
      expect(p.sha256).toMatch(/^[a-f0-9]{64}$/);
    }
  });

  it("files every question under topics of one unit in the set's own subject", () => {
    for (const { set, q, at } of all) {
      const ids = topicIdsOf(set, q);
      expect(ids.length, at).toBeGreaterThan(0);
      expect(new Set(ids).size, at).toBe(ids.length);
      expect(new Set(ids.map((id) => id.split(":")[0])).size, at).toBe(1);
      for (const id of ids) {
        expect(id, at).toContain(":");
        expect(subjectOf.get(id), `${at}: ${id}`).toBe(subjectOf.get(set.unit));
      }
      const folder = set.paper.path.split("/")[0]!.toLowerCase();
      expect(subjectOf.get(set.unit), at).toMatch(folder === "maths" ? /^(further-)?mathematics$/ : new RegExp(`^${folder}$`));
      if (set.paper.path.includes("/Edexcel-IAL/")) expect(set.paper.path, at).toContain(`/Unit-${set.unit.slice(-1)}/`);
    }
  });

  it("places every question and answer on a page of its PDF, in order and without overlap", () => {
    const check = (bands: { band: Band; at: string }[], pdf: { pages: number; height: number }) => {
      let [page, end] = [0, 0];
      for (const { band: [p, top, bottom], at } of bands) {
        expect(p >= 1 && p <= pdf.pages, at).toBe(true);
        // Positions are rounded to a tenth of a point.
        expect(top >= 0 && bottom <= pdf.height + 0.1 && bottom - top >= 8, at).toBe(true);
        expect(p > page || (p === page && top >= end), `${at} starts after what is before it`).toBe(true);
        [page, end] = [p, bottom];
      }
    };
    for (const set of index.sets) {
      check(set.questions.flatMap((q) => q.at.map((band) => ({ band, at: `${set.name} question ${q.n}` }))), set.paper);
      check(set.questions.flatMap((q) => q.answer.map((band) => ({ band, at: `${set.name} answer ${q.n}` }))), set.scheme ?? set.paper);
    }
  });

  it("keeps the questions before the mark scheme when both are in one PDF", () => {
    for (const set of index.sets) {
      expect(Boolean(set.ends), set.name).toBe(!set.scheme);
      if (!set.ends) continue;
      const [last, y = Infinity] = set.ends;
      expect(last >= 1 && last <= set.paper.pages, set.name).toBe(true);
      for (const q of set.questions) {
        for (const [page, , bottom] of q.at) expect(page < last || (page === last && bottom <= y), `${set.name} question ${q.n}`).toBe(true);
        for (const [page, top] of q.answer) expect(page > last || (page === last && top >= y), `${set.name} answer ${q.n}`).toBe(true);
      }
    }
    expect(index.sets.filter((s) => s.ends)).toHaveLength(259);
  });

  it("numbers the questions, and has marks for each and an answer for all but one", () => {
    expect(all).toHaveLength(6126);
    for (const set of index.sets) {
      const numbers = set.questions.map((q) => q.n);
      expect(new Set(numbers).size, set.name).toBe(numbers.length);
      expect([...numbers].sort((a, b) => a - b), set.name).toEqual(numbers);
      // A question that is left out is named, so the page can say so.
      for (const n of set.skipped ?? []) expect(numbers, set.name).not.toContain(n);
    }
    for (const { set, q, at } of all) {
      expect(Number.isInteger(q.marks) && q.marks >= 1 && q.marks <= 30, at).toBe(true);
      if (q.answer.length) expect(q.x![0] >= 0 && q.x![1] <= (set.scheme ?? set.paper).width && q.x![1] - q.x![0] > 100, at).toBe(true);
    }
    expect(all.filter(({ q }) => !q.answer.length).map(({ at }) => at)).toEqual(["physics-5-thermal-energy-set-3 question 19"]);
  });

  it("holds positions and no text of a question", () => {
    const keys = (o: object) => Object.keys(o).sort();
    expect(keys(index)).toEqual(["base", "sets", "version"]);
    for (const set of index.sets) {
      expect(["ends", "name", "paper", "questions", "scheme", "skipped", "title", "unit"], set.name).toEqual(expect.arrayContaining(keys(set)));
      for (const pdf of pdfsOf(set)) expect(keys(pdf)).toEqual(["bytes", "height", "pages", "path", "sha256", "width"]);
    }
    for (const { q, at } of all) {
      expect(["answer", "at", "marks", "n", "topics", "x"], at).toEqual(expect.arrayContaining(keys(q)));
      for (const t of q.topics) expect(t, at).toMatch(/^(W[A-Z]{2}[01]\d:)?\d+(\.\d+)*$/);
    }
  });
});

import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import katex from "katex";
import { describe, expect, it } from "vitest";
import { ALL_UNITS, flattenUnitTopics, type FlatTopic } from "../../src/shared/curriculum";
import catalogue from "../../src/shared/pearson/catalogue.json";
import { parseSheets, sheetsFor } from "../../src/shared/sheets/parse";

const DIR = join(__dirname, "../../src/shared/sheets");
const files = readdirSync(DIR).filter((f) => f.endsWith(".md"));
const MONTHS = "January|May|June|October|November";

/** Every "WBI11 June 2024 Q3, October 2025" style reference in a source line. */
function references(sources: string, unitId: string) {
  const out: { unit: string; month: string; year: number; questions: string[] }[] = [];
  let unit = unitId;
  const re = new RegExp(`\\b(W[A-Z]{2}\\d{2})\\b|\\b(${MONTHS}) (\\d{4})((?:,? (?:and )?Q\\d+(?:\\([a-z]\\))?)*)`, "g");
  for (const m of sources.matchAll(re)) {
    if (m[1]) unit = m[1];
    else out.push({ unit, month: m[2], year: Number(m[3]), questions: [...m[4].matchAll(/Q(\d+(?:\([a-z]\))?)/g)].map((q) => q[1]) });
  }
  return out;
}

/** Every topic below this one. */
const below = (topics: FlatTopic[], id: string): FlatTopic[] => topics.filter((t) => t.parentId === id).flatMap((t) => [t, ...below(topics, t.id)]);

describe.each(files)("cheat sheets in %s", (file) => {
  const unitId = file.replace(".md", "");
  const text = readFileSync(join(DIR, file), "utf8");
  const sheets = parseSheets(unitId, text);
  const topics = flattenUnitTopics(ALL_UNITS.find((u) => u.id === unitId)!);

  it("cover every topic of the unit once", () => {
    const leaves = topics.filter((t) => !topics.some((o) => o.parentId === t.id)).map((t) => t.code);
    expect(sheets.flatMap((s) => s.covers).sort()).toEqual(leaves.sort());
  });

  it("show on the page of a topic, and only those of its own subtopics", () => {
    for (const t of topics) {
      const own = [t, ...below(topics, t.id)].map((x) => x.code);
      const shown = sheetsFor(sheets, t.code, topics.filter((c) => c.parentId === t.id).map((c) => c.code));
      const leaves = own.filter((c) => sheets.some((s) => s.covers.includes(c)));
      expect(shown.length, t.code).toBeGreaterThan(0);
      for (const c of leaves) expect(shown.some((s) => s.covers.includes(c)), `${t.code}: ${c}`).toBe(true);
      for (const s of shown) expect(s.covers.some((c) => own.includes(c)), `${t.code}: ${s.title}`).toBe(true);
    }
  });

  it("name their sources, and only papers that exist", () => {
    for (const s of sheets) {
      expect(s.sources, s.title).toMatch(/specification/);
      for (const r of references(s.sources, unitId)) {
        const found = catalogue.sittings.filter((x) => x.unit === r.unit && x.year === r.year && x.series.startsWith(r.month.slice(0, 3)));
        expect(found.length, `${s.title}: ${r.unit} ${r.month} ${r.year}`).toBeGreaterThan(0);
        for (const q of r.questions) expect(found.some((x) => x.questions.some((y) => String(y.n) === q)), `${s.title}: ${r.unit} ${r.month} ${r.year} Q${q}`).toBe(true);
      }
    }
  });

  it("are about a page each, with formulas that render", () => {
    for (const s of sheets) {
      const maths = s.body.replace(/\\\$/g, ""); // "\$5" is money, not a formula
      const words = s.body.split(/\s+/).length;
      expect(words, `${s.title}: ${words} words`).toBeLessThan(620);
      expect(words, s.title).toBeGreaterThan(80);
      for (const m of maths.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g)) expect(() => katex.renderToString(m[1] ?? m[2], { throwOnError: true, strict: "ignore" }), `${s.title}: ${m[0]}`).not.toThrow();
      expect((maths.match(/\$/g) ?? []).length % 2, `${s.title}: unpaired $`).toBe(0);
    }
  });
});

it("finds the sheet for a topic, and all the sheets for a parent topic", () => {
  const sheets = parseSheets("X", "## A [1.1, 1.2]\nText\nSources: spec\n## B [1.3]\nMore\n## C [10.1]\nOther");
  expect(sheets[0]).toEqual({ unitId: "X", title: "A", covers: ["1.1", "1.2"], body: "Text", sources: "spec" });
  expect(sheetsFor(sheets, "1.2").map((s) => s.title)).toEqual(["A"]);
  expect(sheetsFor(sheets, "1", ["1.1", "1.2", "1.3"]).map((s) => s.title)).toEqual(["A", "B"]);
  expect(sheetsFor(sheets, "10", ["10.1"]).map((s) => s.title)).toEqual(["C"]);
  expect(sheetsFor(sheets, "B1")).toEqual([]);
  expect(sheetsFor(sheets, "B1", ["1.3", "10.1"]).map((s) => s.title)).toEqual(["B", "C"]);
});

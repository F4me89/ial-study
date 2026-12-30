import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import katex from "katex";
import { describe, expect, it } from "vitest";
import { buildCards, versionOf } from "../../scripts/cards/build";
import { dedupKey } from "../../src/server/services/flashcards";
import cardsJson from "../../src/shared/cards/cards.json";
import { parseCards } from "../../src/shared/cards/parse";
import { CARDS_VERSION } from "../../src/shared/cards/version";
import { ALL_UNITS, flattenUnitTopics } from "../../src/shared/curriculum";

const DIR = join(__dirname, "../../src/shared/cards");
const unitIds = readdirSync(DIR)
  .filter((f) => f.endsWith(".md"))
  .map((f) => f.replace(".md", ""));

it("has cards for every unit, and cards.json is up to date with the text files", () => {
  expect(unitIds.sort()).toEqual(ALL_UNITS.map((u) => u.id).sort());
  const built = buildCards();
  expect(cardsJson, "run: npx tsx scripts/cards/build.ts").toEqual(built.cards);
  expect(CARDS_VERSION).toBe(versionOf(readFileSync(join(DIR, "cards.json"), "utf8"), built.count));
});

describe.each(unitIds)("flashcards in %s", (unitId) => {
  const cards = parseCards(readFileSync(join(DIR, `${unitId}.md`), "utf8"));
  const sides = cards.flatMap((c) => [c.front, c.back]);

  it("cover every topic", () => {
    const topics = flattenUnitTopics(ALL_UNITS.find((u) => u.id === unitId)!);
    const leaves = topics.filter((t) => !topics.some((o) => o.parentId === t.id)).map((t) => t.code);
    expect(leaves.filter((c) => !cards.some((k) => k.topicCode === c))).toEqual([]);
    expect(cards.filter((k) => !leaves.includes(k.topicCode)).map((k) => k.topicCode)).toEqual([]);
  });

  it("never ask the same question twice", () => {
    const seen = new Set<string>();
    const twice = cards.filter((c) => seen.has(dedupKey(c.front)) || !seen.add(dedupKey(c.front)));
    expect(twice.map((c) => c.front)).toEqual([]);
  });

  it("are short, and end where the text ends", () => {
    for (const c of cards) {
      expect(c.front.length, c.front).toBeGreaterThan(8);
      expect(c.front.length, c.front).toBeLessThan(260);
      expect(c.back.trim().length, c.front).toBeGreaterThan(0);
      expect(c.back.length, c.front).toBeLessThan(620);
    }
  });

  it("have formulas that render and no stray dollar signs", () => {
    for (const s of sides) {
      const maths = s.replace(/\\\$/g, ""); // "\$5" is money, not a formula
      for (const m of maths.matchAll(/\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g)) expect(() => katex.renderToString(m[1] ?? m[2], { throwOnError: true, strict: "ignore" }), `${s}: ${m[0]}`).not.toThrow();
      expect((maths.match(/\$/g) ?? []).length % 2, `${s}: unpaired $`).toBe(0);
      expect(maths.replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g, ""), `${s}: LaTeX outside a formula`).not.toMatch(/\\[a-z]+/i);
    }
  });
});

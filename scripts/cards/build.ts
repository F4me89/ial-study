// npx tsx scripts/cards/build.ts   Writes src/shared/cards/cards.json and version.ts from the .md files.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ALL_UNITS, flattenUnitTopics } from "../../src/shared/curriculum";
import { parseCards, type BuiltInCards } from "../../src/shared/cards/parse";

const DIR = fileURLToPath(new URL("../../src/shared/cards", import.meta.url));

/** All cards, with units and topics in specification order. */
export function buildCards(): { cards: BuiltInCards; count: number } {
  const cards: BuiltInCards = {};
  let count = 0;
  for (const unit of ALL_UNITS) {
    const file = join(DIR, `${unit.id}.md`);
    if (!existsSync(file)) continue;
    const parsed = parseCards(readFileSync(file, "utf8"));
    const codes = flattenUnitTopics(unit).map((t) => t.code);
    const unknown = parsed.find((c) => !codes.includes(c.topicCode));
    if (unknown) throw new Error(`${unit.id} has no topic ${unknown.topicCode}`);
    cards[unit.id] = {};
    for (const code of codes) {
      const own = parsed.filter((c) => c.topicCode === code);
      if (own.length) cards[unit.id][code] = own.map((c) => [c.front, c.back]);
      count += own.length;
    }
  }
  return { cards, count };
}

export const versionOf = (json: string, count: number) => `${createHash("sha256").update(json).digest("hex").slice(0, 12)}.${count}`;

if (process.argv[1]?.endsWith("build.ts")) {
  const { cards, count } = buildCards();
  const json = JSON.stringify(cards);
  writeFileSync(join(DIR, "cards.json"), json);
  writeFileSync(
    join(DIR, "version.ts"),
    `// Written by scripts/cards/build.ts with cards.json. The app adds the cards to the database again\n// when this changes, without loading the large file on every start.\nexport const CARDS_VERSION = "${versionOf(json, count)}";\n`,
  );
  console.log(count, "cards", Object.entries(cards).map(([u, t]) => `${u} ${Object.values(t).flat().length}`).join(", "));
}

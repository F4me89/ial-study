import { writeFileSync } from "node:fs";
import { SUBJECTS, flattenUnitTopics } from "../../src/shared/curriculum";
const out: Record<string, unknown[]> = {};
for (const s of SUBJECTS) for (const u of s.units) out[u.id] = flattenUnitTopics(u).map((t) => ({ id: t.id, code: t.code, title: t.title, points: t.points, parentId: t.parentId, optionCode: t.optionCode, depth: t.depth, kind: t.kind, themes: t.themes, summary: t.summary }));
writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log(Object.keys(out).length, "units");

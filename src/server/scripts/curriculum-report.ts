import { SUBJECTS, flattenUnitTopics } from "@shared/curriculum";

// Usage: npm run curriculum:check
// Prints how each unit's content was verified and which items are still to be confirmed.

for (const s of SUBJECTS) {
  console.log(`\n${s.name} (${s.qualificationCode}), ${s.specification}`);
  for (const u of s.units) {
    const flat = flattenUnitTopics(u);
    const pending = flat.filter((t) => t.toConfirm);
    console.log(`  ${u.shortCode.padEnd(4)} ${u.id.padEnd(7)} ${u.level}  ${u.defaultStatus.padEnd(9)} ${u.verification.padEnd(19)} ${flat.length} topic rows${pending.length ? `, ${pending.length} to confirm` : ""}`);
    for (const p of pending) console.log(`        to confirm: ${p.code} ${p.title}`);
    for (const o of u.options ?? []) {
      if (o.verification !== "spec-verified") console.log(`        option ${o.code} ${o.title}: ${o.verification}${o.note ? ` (${o.note})` : ""}`);
    }
  }
}

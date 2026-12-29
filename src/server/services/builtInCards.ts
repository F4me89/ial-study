import { and, eq, inArray } from "drizzle-orm";
import type { Db } from "../db/client";
import { flashcards, topics, units } from "../db/schema";
import { sha256 } from "../lib/ids";
import type { BuiltInCards } from "@shared/cards/parse";
import { CARDS_VERSION } from "@shared/cards/version";
import { dedupKey } from "./flashcards";
import { getSetting, setSetting } from "./settings";

// The flashcards that come with the app. They are added once and then belong to the student:
// reviews, edits, suspending and deleting all stay as the student left them after an update.

const VERSION_KEY = "cards.version";
const DELETED_KEY = "cards.deleted";

/** The same card has the same id on every device. */
export const builtInCardId = (unitId: string, front: string) => `std-${sha256(`${unitId}|${dedupKey(front)}`).slice(0, 24)}`;
/** Kept in source_ref, so a card the student edited can be told from one still as it came. */
const textHash = (topicId: string, front: string, back: string) => sha256(JSON.stringify([topicId, front, back])).slice(0, 24);

export const cardsNeedSeeding = (db: Db) => getSetting<string | null>(db, VERSION_KEY, null) !== CARDS_VERSION;

/** Remembers a built-in card the student deleted, so an update does not bring it back. */
export function rememberDeletedCard(db: Db, id: string) {
  setSetting(db, DELETED_KEY, [...new Set([...getSetting<string[]>(db, DELETED_KEY, []), id])]);
}

export function seedBuiltInCards(db: Db, all: BuiltInCards, now = new Date()) {
  const result = { added: 0, updated: 0, removed: 0 };
  const deleted = new Set(getSetting<string[]>(db, DELETED_KEY, []));
  const unitIds = new Set(db.select({ id: units.id }).from(units).all().map((u) => u.id));
  const wanted = new Set<string>();
  // One millisecond apart, so cards with the same due date come in specification order.
  let order = 0;

  db.$client.transaction(() => {
    for (const [unitId, byTopic] of Object.entries(all)) {
      if (!unitIds.has(unitId)) continue;
      const topicOf = new Map(db.select({ id: topics.id, code: topics.code }).from(topics).where(and(eq(topics.unitId, unitId), eq(topics.source, "spec"))).all().map((t) => [t.code, t.id]));
      const rows = db.select().from(flashcards).where(eq(flashcards.unitId, unitId)).all();
      const byId = new Map(rows.map((r) => [r.id, r]));
      const keys = new Set(rows.map((r) => r.dedupKey));
      for (const [code, pairs] of Object.entries(byTopic)) {
        const topicId = topicOf.get(code);
        if (!topicId) continue;
        for (const [front, back] of pairs) {
          const id = builtInCardId(unitId, front);
          const at = new Date(now.getTime() + order++);
          wanted.add(id);
          const hash = textHash(topicId, front, back);
          const old = byId.get(id);
          if (old) {
            const untouched = old.sourceRef === textHash(old.topicId ?? "", old.front, old.back);
            if (untouched && old.sourceRef !== hash) {
              db.update(flashcards).set({ topicId, front, back, sourceRef: hash, updatedAt: now }).where(eq(flashcards.id, id)).run();
              result.updated++;
            }
            continue;
          }
          const key = dedupKey(front);
          // The student deleted it, or already has a card with this front.
          if (deleted.has(id) || keys.has(key)) continue;
          keys.add(key);
          db.insert(flashcards).values({ id, unitId, topicId, front, back, source: "built_in", sourceRef: hash, dedupKey: key, due: at, createdAt: at, updatedAt: now }).run();
          result.added++;
        }
      }
    }
    // Cards a later version no longer has go, unless the student has reviewed or changed them.
    const gone = db
      .select()
      .from(flashcards)
      .where(and(eq(flashcards.source, "built_in"), eq(flashcards.reps, 0), eq(flashcards.suspended, false)))
      .all()
      .filter((c) => !wanted.has(c.id) && c.sourceRef === textHash(c.topicId ?? "", c.front, c.back))
      .map((c) => c.id);
    for (let i = 0; i < gone.length; i += 500) db.delete(flashcards).where(inArray(flashcards.id, gone.slice(i, i + 500))).run();
    result.removed = gone.length;
    setSetting(db, VERSION_KEY, CARDS_VERSION);
  })();
  return result;
}

import { eq } from "drizzle-orm";
import type { Db } from "../db/client";
import { settings } from "../db/schema";

// Small key/value store for user preferences and server state (JSON values).

export function getSetting<T>(db: Db, key: string, fallback: T): T {
  const row = db.select().from(settings).where(eq(settings.key, key)).get();
  return row ? (row.value as T) : fallback;
}

export function setSetting(db: Db, key: string, value: unknown) {
  const now = new Date();
  db.insert(settings)
    .values({ key, value, updatedAt: now })
    .onConflictDoUpdate({ target: settings.key, set: { value, updatedAt: now } })
    .run();
}

/** Preferences the student can change in Settings. Anything else in the table is server state. */
export const USER_SETTING_KEYS = [
  "flashcards.retention",
  "flashcards.newPerDay",
  "tutor.style",
  "ink.palmRejection",
  "ink.defaultColor",
  "ink.defaultWidth",
  "display.theme",
  /** The subject the app is showing. */
  "study.subject",
  /** The subjects the student can switch between. Left out until the student changes it. */
  "study.visibleSubjects",
] as const;

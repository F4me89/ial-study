import type { Db } from "../db/client";
import { learningEvents, learningSessions, units } from "../db/schema";
import { newId } from "../lib/ids";
import { eq } from "drizzle-orm";

export type EventType =
  | "session.started"
  | "session.ended"
  | "lesson.opened"
  | "lesson.generated"
  | "lesson.completed"
  | "tutor.message"
  | "question.generated"
  | "attempt.started"
  | "attempt.submitted"
  | "attempt.marked"
  | "flashcard.reviewed"
  | "flashcards.created"
  | "paper.uploaded"
  | "paper.indexed"
  | "document.opened"
  | "document.finished"
  | "document.reopened"
  | "note.saved";

export interface EventInput {
  type: EventType;
  sessionId?: string | null;
  subjectId?: string | null;
  unitId?: string | null;
  topicId?: string | null;
  refId?: string | null;
  payload?: Record<string, unknown>;
}

/** Appends to the activity log and touches the session's last-activity time. */
export function logEvent(db: Db, e: EventInput) {
  const now = new Date();
  db.insert(learningEvents)
    .values({
      id: newId(),
      type: e.type,
      sessionId: e.sessionId ?? null,
      subjectId: e.subjectId ?? (e.unitId ? db.select({ s: units.subjectId }).from(units).where(eq(units.id, e.unitId)).get()?.s : null) ?? null,
      unitId: e.unitId ?? null,
      topicId: e.topicId ?? null,
      refId: e.refId ?? null,
      payload: e.payload ?? {},
      createdAt: now,
    })
    .run();
  if (e.sessionId) db.update(learningSessions).set({ lastActivityAt: now }).where(eq(learningSessions.id, e.sessionId)).run();
}

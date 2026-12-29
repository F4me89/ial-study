import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { attempts, learningEvents, learningSessions, mistakes, questions, topics, tutorConversations, units, workspaceDocuments } from "../db/schema";
import { newId } from "../lib/ids";
import { badRequest, notFound } from "../lib/http";
import { LEARNING_MODES, LEARNING_MODE_LABELS, MISTAKE_LABELS, type LearningMode, type MistakeCategory } from "@shared/constants";
import { logEvent } from "./events";
import { requireSubject, sessionInSubject } from "./subjectScope";

export type SessionRow = typeof learningSessions.$inferSelect;

export function createSession(db: Db, input: { mode: string; subjectId?: string | null; unitIds: string[]; topicIds?: string[]; title?: string; state?: Record<string, unknown> }) {
  if (!(LEARNING_MODES as readonly string[]).includes(input.mode)) throw badRequest(`Unknown learning mode ${input.mode}`);
  const mode = input.mode as LearningMode;
  const unitRows = input.unitIds.length ? db.select().from(units).where(inArray(units.id, input.unitIds)).all() : [];
  if (unitRows.length !== input.unitIds.length) throw notFound("One or more units");
  const topicIds = input.topicIds ?? [];
  const topicRows = topicIds.length ? db.select().from(topics).where(inArray(topics.id, topicIds)).all() : [];
  if (topicRows.length !== topicIds.length) throw notFound("One or more topics");
  for (const t of topicRows) {
    if (!input.unitIds.includes(t.unitId)) throw badRequest(`Topic ${t.code} belongs to ${t.unitId}, which is not selected for this session.`);
  }
  const subjectId = requireSubject(db, input);
  const title =
    input.title?.trim() ||
    `${LEARNING_MODE_LABELS[mode]}: ${
      topicRows.length
        ? topicRows
            .slice(0, 3)
            .map((t) => `${unitRows.find((u) => u.id === t.unitId)?.shortCode} ${t.code} ${t.title}`)
            .join(", ") + (topicRows.length > 3 ? ` and ${topicRows.length - 3} more` : "")
        : unitRows.map((u) => u.shortCode).join(", ") || "all units"
    }`;
  const id = newId();
  const now = new Date();
  db.insert(learningSessions)
    .values({ id, mode, title: title.slice(0, 200), subjectId, unitIds: input.unitIds, topicIds, state: input.state ?? {}, startedAt: now, lastActivityAt: now })
    .run();
  logEvent(db, { type: "session.started", sessionId: id, subjectId, unitId: input.unitIds.length === 1 ? input.unitIds[0] : null, payload: { mode } });
  return db.select().from(learningSessions).where(eq(learningSessions.id, id)).get()!;
}

export function listSessions(db: Db, opts: { subjectId: string; status?: "active" | "completed"; limit?: number; offset?: number }) {
  return db
    .select()
    .from(learningSessions)
    .where(and(sessionInSubject(db, opts.subjectId, opts.status !== "active"), opts.status ? eq(learningSessions.status, opts.status) : undefined))
    .orderBy(desc(learningSessions.lastActivityAt))
    .limit(Math.min(opts.limit ?? 30, 200))
    .offset(opts.offset ?? 0)
    .all();
}

export function updateSessionState(db: Db, id: string, state: Record<string, unknown>) {
  const s = db.select().from(learningSessions).where(eq(learningSessions.id, id)).get();
  if (!s) throw notFound("Session");
  db.update(learningSessions)
    .set({ state: { ...s.state, ...state }, lastActivityAt: new Date() })
    .where(eq(learningSessions.id, id))
    .run();
  return db.select().from(learningSessions).where(eq(learningSessions.id, id)).get()!;
}

/** Everything recorded during a session, used for the session page and its summary. */
export function sessionActivity(db: Db, id: string) {
  const session = db.select().from(learningSessions).where(eq(learningSessions.id, id)).get();
  if (!session) throw notFound("Session");
  const docs = db.select().from(workspaceDocuments).where(eq(workspaceDocuments.sessionId, id)).orderBy(asc(workspaceDocuments.createdAt)).all();
  const sessionAttempts = db
    .select({
      id: attempts.id,
      questionId: attempts.questionId,
      title: questions.title,
      unitId: questions.unitId,
      topicId: questions.topicId,
      status: attempts.status,
      marksAwarded: attempts.marksAwarded,
      marksAvailable: attempts.marksAvailable,
      selfMark: attempts.selfMark,
      markedBy: attempts.markedBy,
      score: attempts.score,
      submittedAt: attempts.submittedAt,
    })
    .from(attempts)
    .innerJoin(questions, eq(questions.id, attempts.questionId))
    .where(eq(attempts.sessionId, id))
    .orderBy(asc(attempts.createdAt))
    .all();
  const attemptIds = sessionAttempts.map((a) => a.id);
  const sessionMistakes = attemptIds.length
    ? db
        .select({ category: mistakes.category, description: mistakes.description, topicId: mistakes.topicId, marksLost: mistakes.marksLost })
        .from(mistakes)
        .where(inArray(mistakes.attemptId, attemptIds))
        .all()
    : [];
  const events = db
    .select({ type: learningEvents.type, topicId: learningEvents.topicId, payload: learningEvents.payload, createdAt: learningEvents.createdAt })
    .from(learningEvents)
    .where(eq(learningEvents.sessionId, id))
    .orderBy(asc(learningEvents.createdAt))
    .all();
  const conversations = db
    .select({ id: tutorConversations.id, title: tutorConversations.title, messages: sql<number>`(select count(*) from tutor_messages m where m.conversation_id = ${tutorConversations.id} and m.role = 'user')` })
    .from(tutorConversations)
    .where(eq(tutorConversations.sessionId, id))
    .all();
  const end = session.endedAt ?? new Date();
  const reviewEvents = events.filter((e) => e.type === "flashcard.reviewed");
  const topicIds = [...new Set([...session.topicIds, ...sessionAttempts.map((a) => a.topicId).filter(Boolean), ...events.map((e) => e.topicId).filter(Boolean)])] as string[];
  const topicRows = topicIds.length ? db.select({ id: topics.id, code: topics.code, title: topics.title, unitId: topics.unitId }).from(topics).where(inArray(topics.id, topicIds)).all() : [];
  const marked = sessionAttempts.filter((a) => a.status === "marked" && a.marksAvailable);
  return {
    session,
    documents: docs,
    attempts: sessionAttempts,
    mistakes: sessionMistakes,
    events,
    conversations,
    topics: topicRows,
    stats: {
      durationMin: Math.max(0, Math.round((end.getTime() - session.startedAt.getTime()) / 60000)),
      questionsAttempted: new Set(sessionAttempts.map((a) => a.questionId)).size,
      marksAwarded: marked.reduce((s, a) => s + (a.marksAwarded ?? 0), 0),
      marksAvailable: marked.reduce((s, a) => s + (a.marksAvailable ?? 0), 0),
      flashcardsReviewed: reviewEvents.length,
      flashcardsForgotten: reviewEvents.filter((e) => (e.payload as { rating?: number }).rating === 1).length,
      tutorMessages: conversations.reduce((s, c) => s + c.messages, 0),
      lessonsCompleted: events.filter((e) => e.type === "lesson.completed").length,
    },
  };
}

export type SessionActivity = ReturnType<typeof sessionActivity>;

/** Plain-text record of a session for the AI summary. */
export function activityRecord(a: SessionActivity): string {
  const t = (id: string | null) => {
    const row = a.topics.find((x) => x.id === id);
    return row ? `${row.code} ${row.title}` : "no topic";
  };
  const lines = [
    `Session: ${a.session.title} (${LEARNING_MODE_LABELS[a.session.mode as LearningMode] ?? a.session.mode}), ${a.stats.durationMin} minutes.`,
    `Topics selected: ${a.session.topicIds.map(t).join("; ") || "none"}.`,
    `Lessons completed: ${a.stats.lessonsCompleted}. Tutor messages from the student: ${a.stats.tutorMessages}.`,
    `Flashcards reviewed: ${a.stats.flashcardsReviewed}, forgotten: ${a.stats.flashcardsForgotten}.`,
    "Questions:",
    ...(a.attempts.length
      ? a.attempts.map((x) => `- ${x.title} (${t(x.topicId)}): ${x.status === "marked" ? `${x.marksAwarded}/${x.marksAvailable}` : x.status}`)
      : ["- none"]),
    "Mistakes found in marking:",
    ...(a.mistakes.length ? a.mistakes.map((m) => `- ${MISTAKE_LABELS[m.category as MistakeCategory] ?? m.category} (${t(m.topicId)}): ${m.description}`) : ["- none"]),
  ];
  return lines.join("\n");
}

/** Summary built from the record alone, used when AI is not configured or fails. */
export function factualSummary(a: SessionActivity) {
  const t = (id: string | null) => a.topics.find((x) => x.id === id);
  const weak = new Map<string, number>();
  for (const x of a.attempts) if (x.status === "marked" && (x.score ?? 1) < 0.6 && x.topicId) weak.set(x.topicId, (weak.get(x.topicId) ?? 0) + 1);
  const byCategory = new Map<string, number>();
  for (const m of a.mistakes) byCategory.set(m.category, (byCategory.get(m.category) ?? 0) + 1);
  const s = a.stats;
  return {
    overview:
      `${s.durationMin} minutes. ${s.questionsAttempted} question${s.questionsAttempted === 1 ? "" : "s"} attempted` +
      (s.marksAvailable ? `, ${s.marksAwarded}/${s.marksAvailable} marks on marked work` : "") +
      `. ${s.flashcardsReviewed} flashcards reviewed, ${s.lessonsCompleted} lessons completed.`,
    learned: a.events
      .filter((e) => e.type === "lesson.completed")
      .map((e) => t(e.topicId))
      .filter(Boolean)
      .map((x) => `Completed the lesson on ${x!.code} ${x!.title}.`),
    mistakes: [...byCategory.entries()].map(([c, n]) => `${MISTAKE_LABELS[c as MistakeCategory] ?? c}: ${n}`),
    practiseMore: [...weak.keys()].map((id) => t(id)).filter(Boolean).map((x) => `${x!.code} ${x!.title}`),
    nextSteps: [] as string[],
  };
}

export function completeSession(db: Db, id: string, summary: Record<string, unknown>) {
  const now = new Date();
  db.update(learningSessions).set({ status: "completed", endedAt: now, summary, lastActivityAt: now }).where(eq(learningSessions.id, id)).run();
  const s = db.select().from(learningSessions).where(eq(learningSessions.id, id)).get()!;
  logEvent(db, { type: "session.ended", sessionId: id, subjectId: s.subjectId, payload: {} });
  return s;
}

export function deleteSession(db: Db, id: string) {
  const r = db.delete(learningSessions).where(eq(learningSessions.id, id)).run();
  if (!r.changes) throw notFound("Session");
}


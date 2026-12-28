import { and, eq, gte, inArray, isNotNull, ne, sql } from "drizzle-orm";
import type { Db } from "../db/client";
import { attempts, flashcardReviews, flashcards, learningEvents, mistakes, questions, topicProgress, tutorConversations, tutorMessages, units } from "../db/schema";
import { computeMastery, MASTERY_RANK, type MarkedAttemptEvidence } from "@shared/mastery";
import { EXAM_CONDITION_MODES, MASTERY_STATES, type MasteryState, type WorkspaceMode } from "@shared/constants";
import { TopicTree } from "./topicTree";
import { getSetting, setSetting } from "./settings";

// Recomputes topic_progress from stored evidence: marked attempts, lesson events, tutor messages
// and flashcard lapses. Progress is always derived, never set by hand, so it can be rebuilt.

const LAPSE_WINDOW_DAYS = 14;

interface UnitEvidence {
  attempts: (MarkedAttemptEvidence & { topicIds: string[] })[];
  lessonOpened: Map<string, Date>;
  lessonCompleted: Map<string, Date>;
  tutorMessages: Map<string, { count: number; last: Date }>;
  lapses: Map<string, number>;
  reviewActivity: Map<string, Date>;
}

function loadUnitEvidence(db: Db, unitId: string, now: Date): UnitEvidence {
  const rows = db
    .select({
      questionId: attempts.questionId,
      score: attempts.score,
      submittedAt: attempts.submittedAt,
      mode: attempts.mode,
      hintsUsed: attempts.hintsUsed,
      tutorAssisted: attempts.tutorAssisted,
      topicId: questions.topicId,
      extra: questions.extraTopicIds,
    })
    .from(attempts)
    .innerJoin(questions, eq(questions.id, attempts.questionId))
    .where(and(eq(questions.unitId, unitId), eq(attempts.status, "marked"), isNotNull(attempts.score)))
    .all();
  const ev: UnitEvidence = {
    attempts: rows.map((r) => ({
      questionId: r.questionId,
      score: r.score ?? 0,
      submittedAt: r.submittedAt ?? now,
      examConditions: EXAM_CONDITION_MODES.includes(r.mode as WorkspaceMode) && r.hintsUsed === 0 && !r.tutorAssisted,
      topicIds: [r.topicId, ...(r.extra ?? [])].filter((x): x is string => Boolean(x)),
    })),
    lessonOpened: new Map(),
    lessonCompleted: new Map(),
    tutorMessages: new Map(),
    lapses: new Map(),
    reviewActivity: new Map(),
  };

  const lessonRows = db
    .select({ type: learningEvents.type, topicId: learningEvents.topicId, at: learningEvents.createdAt })
    .from(learningEvents)
    .where(and(eq(learningEvents.unitId, unitId), inArray(learningEvents.type, ["lesson.opened", "lesson.completed"])))
    .all();
  for (const r of lessonRows) {
    if (!r.topicId) continue;
    const map = r.type === "lesson.opened" ? ev.lessonOpened : ev.lessonCompleted;
    const prev = map.get(r.topicId);
    if (!prev || r.at > prev) map.set(r.topicId, r.at);
  }

  const tutorRows = db
    .select({ topicId: tutorConversations.topicId, n: sql<number>`count(*)`, last: sql<number>`max(${tutorMessages.createdAt})` })
    .from(tutorMessages)
    .innerJoin(tutorConversations, eq(tutorConversations.id, tutorMessages.conversationId))
    .where(and(eq(tutorConversations.unitId, unitId), eq(tutorMessages.role, "user"), isNotNull(tutorConversations.topicId)))
    .groupBy(tutorConversations.topicId)
    .all();
  for (const r of tutorRows) if (r.topicId) ev.tutorMessages.set(r.topicId, { count: r.n, last: new Date(r.last) });

  const since = new Date(now.getTime() - LAPSE_WINDOW_DAYS * 86_400_000);
  const reviewRows = db
    .select({
      topicId: flashcards.topicId,
      lapses: sql<number>`sum(case when ${flashcardReviews.rating} = 1 and ${flashcardReviews.stateBefore} = 2 and ${flashcardReviews.reviewedAt} >= ${since.getTime()} then 1 else 0 end)`,
      last: sql<number>`max(${flashcardReviews.reviewedAt})`,
    })
    .from(flashcardReviews)
    .innerJoin(flashcards, eq(flashcards.id, flashcardReviews.cardId))
    .where(and(eq(flashcards.unitId, unitId), isNotNull(flashcards.topicId)))
    .groupBy(flashcards.topicId)
    .all();
  for (const r of reviewRows) {
    if (!r.topicId) continue;
    if (r.lapses) ev.lapses.set(r.topicId, r.lapses);
    if (r.last) ev.reviewActivity.set(r.topicId, new Date(r.last));
  }
  return ev;
}

const maxDate = (dates: (Date | null | undefined)[]) =>
  dates.reduce<Date | null>((m, d) => (d && (!m || d > m) ? d : m), null);

/** Recomputes every topic in a unit. Returns the number of rows written. */
export function recomputeUnit(db: Db, unitId: string, now = new Date()): number {
  const tree = TopicTree.load(db, unitId);
  const ev = loadUnitEvidence(db, unitId, now);
  let written = 0;
  db.$client.transaction(() => {
    for (const topic of tree.byId.values()) {
      const scope = tree.descendants(topic.id);
      const topicAttempts = ev.attempts.filter((a) => a.topicIds.some((t) => scope.has(t)));
      const childIds = [...scope].filter((id) => id !== topic.id);
      const leafIds = childIds.filter((id) => !(tree.children.get(id)?.length));

      const opened = maxDate([...scope].map((id) => ev.lessonOpened.get(id)));
      // A parent counts as completed when its own lesson is, or when every leaf below it is.
      let completed = ev.lessonCompleted.get(topic.id) ?? null;
      if (!completed && leafIds.length && leafIds.every((id) => ev.lessonCompleted.has(id))) {
        completed = maxDate(leafIds.map((id) => ev.lessonCompleted.get(id)));
      }
      let tutorCount = 0;
      let tutorLast: Date | null = null;
      let lapses = 0;
      let reviewLast: Date | null = null;
      for (const id of scope) {
        const t = ev.tutorMessages.get(id);
        if (t) {
          tutorCount += t.count;
          tutorLast = maxDate([tutorLast, t.last]);
        }
        lapses += ev.lapses.get(id) ?? 0;
        reviewLast = maxDate([reviewLast, ev.reviewActivity.get(id)]);
      }
      const lastActivity = maxDate([opened, completed, tutorLast, reviewLast, ...topicAttempts.map((a) => a.submittedAt)]);
      const result = computeMastery(
        {
          attempts: topicAttempts,
          lessonOpenedAt: opened,
          lessonCompletedAt: completed,
          tutorMessages: tutorCount,
          recentFlashcardLapses: lapses,
          lastActivityAt: lastActivity,
        },
        now,
      );
      const values = {
        topicId: topic.id,
        unitId,
        state: result.state,
        recentAccuracy: result.recentAccuracy,
        attemptsCount: result.attemptsCount,
        distinctQuestions: result.distinctQuestions,
        distinctDays: result.distinctDays,
        bestExamScore: result.bestExamConditionScore,
        reasons: result.reasons,
        lessonOpenedAt: opened,
        lessonCompletedAt: completed,
        lastActivityAt: lastActivity,
        updatedAt: now,
      };
      db.insert(topicProgress).values(values).onConflictDoUpdate({ target: topicProgress.topicId, set: values }).run();
      written++;
    }
  })();
  return written;
}

export function recomputeUnits(db: Db, unitIds: Iterable<string>, now = new Date()) {
  for (const id of new Set(unitIds)) recomputeUnit(db, id, now);
}

export function recomputeAll(db: Db, now = new Date()) {
  const ids = db.select({ id: units.id }).from(units).all().map((u) => u.id);
  recomputeUnits(db, ids, now);
  setSetting(db, "progress.lastFullRecompute", now.toISOString());
}

/** Time-based states (inactivity) change without new events, so refresh at most every few hours. */
export function refreshIfStale(db: Db, maxAgeHours = 6) {
  const last = getSetting<string | null>(db, "progress.lastFullRecompute", null);
  if (!last || Date.now() - new Date(last).getTime() > maxAgeHours * 3_600_000) recomputeAll(db);
}

export interface UnitProgressSummary {
  unitId: string;
  total: number;
  counts: Record<MasteryState, number>;
  /** Share of leaf topics understood or better. */
  coverage: number;
  /** Share of leaf topics mastered. */
  mastery: number;
  recentAccuracy: number | null;
  attempts: number;
  optionNotSelected: boolean;
}

export function unitSummary(db: Db, unitId: string): UnitProgressSummary {
  const tree = TopicTree.load(db, unitId);
  const leaves = tree.leaves();
  const rows = db.select().from(topicProgress).where(eq(topicProgress.unitId, unitId)).all();
  const byTopic = new Map(rows.map((r) => [r.topicId, r]));
  const counts = Object.fromEntries(MASTERY_STATES.map((s) => [s, 0])) as Record<MasteryState, number>;
  let accNum = 0;
  let accDen = 0;
  let attemptsTotal = 0;
  for (const leaf of leaves) {
    const p = byTopic.get(leaf.id);
    const state = (p?.state ?? "not_started") as MasteryState;
    counts[state]++;
    if (p?.recentAccuracy != null) {
      accNum += p.recentAccuracy * p.attemptsCount;
      accDen += p.attemptsCount;
    }
    attemptsTotal += p?.attemptsCount ?? 0;
  }
  const total = leaves.length;
  const good = counts.understood + counts.applied + counts.mastered;
  const hasOptions = [...tree.byId.values()].some((t) => t.kind === "option");
  return {
    unitId,
    total,
    counts,
    coverage: total ? good / total : 0,
    mastery: total ? counts.mastered / total : 0,
    recentAccuracy: accDen ? accNum / accDen : null,
    attempts: attemptsTotal,
    optionNotSelected: hasOptions && !tree.selectedOption,
  };
}

export interface WeakTopic {
  topicId: string;
  unitId: string;
  code: string;
  title: string;
  state: MasteryState;
  recentAccuracy: number | null;
  attempts: number;
  openMistakes: number;
  reasons: string[];
}

/** Weak topics in the units the student takes in one subject, ranked weakest first. Based on stored results only. */
export function weakTopics(db: Db, opts: { subjectId: string; unitIds?: string[]; limit?: number }): WeakTopic[] {
  const unitRows = db
    .select({ id: units.id })
    .from(units)
    .where(and(ne(units.status, "excluded"), eq(units.subjectId, opts.subjectId), opts.unitIds?.length ? inArray(units.id, opts.unitIds) : undefined))
    .all();
  const since = new Date(Date.now() - 60 * 86_400_000);
  const out: WeakTopic[] = [];
  for (const u of unitRows) {
    const tree = TopicTree.load(db, u.id);
    const progress = new Map(db.select().from(topicProgress).where(eq(topicProgress.unitId, u.id)).all().map((p) => [p.topicId, p]));
    const mistakeRows = db
      .select({ topicId: mistakes.topicId, n: sql<number>`count(*)` })
      .from(mistakes)
      .where(and(eq(mistakes.unitId, u.id), eq(mistakes.resolved, false), gte(mistakes.createdAt, since)))
      .groupBy(mistakes.topicId)
      .all();
    const mistakeCount = new Map(mistakeRows.filter((m) => m.topicId).map((m) => [m.topicId!, m.n]));
    for (const leaf of tree.leaves()) {
      const p = progress.get(leaf.id);
      const open = [...tree.descendants(leaf.id)].reduce((s, id) => s + (mistakeCount.get(id) ?? 0), 0);
      const state = (p?.state ?? "not_started") as MasteryState;
      const acc = p?.recentAccuracy ?? null;
      const weak = state === "needs_revision" || (p && p.attemptsCount > 0 && acc !== null && acc < 0.6) || open >= 2;
      if (!weak) continue;
      const reasons = [...(p?.reasons ?? [])];
      if (open >= 2) reasons.push(`${open} unresolved mistakes in the last 60 days.`);
      out.push({ topicId: leaf.id, unitId: u.id, code: leaf.code, title: leaf.title, state, recentAccuracy: acc, attempts: p?.attemptsCount ?? 0, openMistakes: open, reasons });
    }
  }
  out.sort((a, b) => MASTERY_RANK[a.state] - MASTERY_RANK[b.state] || (a.recentAccuracy ?? 1) - (b.recentAccuracy ?? 1) || b.openMistakes - a.openMistakes);
  return out.slice(0, opts.limit ?? 10);
}

/** Topics touched by a question: its own topics plus their ancestors. */
export function unitsForQuestion(db: Db, questionId: string): string[] {
  const q = db.select({ unitId: questions.unitId }).from(questions).where(eq(questions.id, questionId)).get();
  return q ? [q.unitId] : [];
}

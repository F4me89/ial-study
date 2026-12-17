import type { MasteryState } from "./constants";

// Evidence-based mastery rules. Reading theory alone never moves a topic beyond "studied".
// Pure functions so they can be unit tested and recomputed from raw data at any time.

export interface MarkedAttemptEvidence {
  /** Fraction of marks awarded, 0..1. */
  score: number;
  submittedAt: Date;
  questionId: string;
  /** True when sat under exam conditions: timed or independent mode, no hints used. */
  examConditions: boolean;
}

export interface TopicEvidence {
  attempts: MarkedAttemptEvidence[];
  lessonOpenedAt?: Date | null;
  lessonCompletedAt?: Date | null;
  tutorMessages: number;
  /** Flashcard lapses ("Again" after the card had been learned) on this topic in the last 14 days. */
  recentFlashcardLapses: number;
  lastActivityAt?: Date | null;
}

export interface MasteryResult {
  state: MasteryState;
  recentAccuracy: number | null;
  attemptsCount: number;
  distinctQuestions: number;
  distinctDays: number;
  bestExamConditionScore: number | null;
  reasons: string[];
}

export const MASTERY_RULES = {
  understoodMinScore: 0.5,
  appliedMinAttempts: 3,
  appliedMinAccuracy: 0.65,
  appliedMinQuestions: 2,
  masteredMinAttempts: 5,
  masteredMinDays: 2,
  masteredMinAccuracy: 0.8,
  masteredExamMinScore: 0.75,
  revisionAccuracyBelow: 0.5,
  revisionInactiveDays: 30,
  revisionFlashcardLapses: 3,
  recencyDecay: 0.7,
  recentWindow: 10,
} as const;

const DAY_MS = 86_400_000;

/** Weighted accuracy over the most recent attempts; the newest attempt has weight 1. */
export function recentWeightedAccuracy(attempts: MarkedAttemptEvidence[]): number | null {
  if (!attempts.length) return null;
  const sorted = [...attempts].sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime()).slice(0, MASTERY_RULES.recentWindow);
  let num = 0;
  let den = 0;
  sorted.forEach((a, i) => {
    const w = Math.pow(MASTERY_RULES.recencyDecay, i);
    num += w * clamp01(a.score);
    den += w;
  });
  return num / den;
}

function clamp01(x: number) {
  return Math.max(0, Math.min(1, x));
}

const dayKey = (d: Date) => d.toISOString().slice(0, 10);

export function computeMastery(ev: TopicEvidence, now: Date = new Date()): MasteryResult {
  const R = MASTERY_RULES;
  const attempts = ev.attempts;
  const recent = recentWeightedAccuracy(attempts);
  const distinctQuestions = new Set(attempts.map((a) => a.questionId)).size;
  const distinctDays = new Set(attempts.map((a) => dayKey(a.submittedAt))).size;
  const examScores = attempts.filter((a) => a.examConditions).map((a) => a.score);
  const bestExam = examScores.length ? Math.max(...examScores) : null;
  const best = attempts.length ? Math.max(...attempts.map((a) => a.score)) : null;
  const reasons: string[] = [];
  const base = { recentAccuracy: recent, attemptsCount: attempts.length, distinctQuestions, distinctDays, bestExamConditionScore: bestExam };

  const hasStudyActivity = Boolean(ev.lessonOpenedAt) || ev.tutorMessages > 0;
  if (!attempts.length) {
    if (ev.lessonCompletedAt) return { ...base, state: "studied", reasons: ["Lesson completed; no marked questions yet."] };
    if (hasStudyActivity) return { ...base, state: "studying", reasons: ["Lesson or tutor activity; no marked questions yet."] };
    return { ...base, state: "not_started", reasons: ["No activity yet."] };
  }

  // Highest level reached on the evidence, before checking for decay.
  let level: MasteryState = "studying";
  if (best !== null && best >= R.understoodMinScore) level = "understood";
  if (attempts.length >= R.appliedMinAttempts && (recent ?? 0) >= R.appliedMinAccuracy && distinctQuestions >= R.appliedMinQuestions) {
    level = "applied";
  }
  if (
    attempts.length >= R.masteredMinAttempts &&
    distinctDays >= R.masteredMinDays &&
    (recent ?? 0) >= R.masteredMinAccuracy &&
    bestExam !== null &&
    bestExam >= R.masteredExamMinScore
  ) {
    level = "mastered";
  }

  if (level === "studying") {
    reasons.push(`No marked attempt has reached ${Math.round(R.understoodMinScore * 100)}% yet.`);
    return { ...base, state: "studying", reasons };
  }

  // Decay checks: only apply once a topic had been understood or better.
  const lastActivity = ev.lastActivityAt ?? attempts.reduce((m, a) => (a.submittedAt > m ? a.submittedAt : m), attempts[0].submittedAt);
  const inactiveDays = (now.getTime() - lastActivity.getTime()) / DAY_MS;
  if (recent !== null && recent < R.revisionAccuracyBelow) {
    reasons.push(`Recent accuracy ${Math.round(recent * 100)}% is below ${Math.round(R.revisionAccuracyBelow * 100)}%.`);
  }
  if (inactiveDays > R.revisionInactiveDays) {
    reasons.push(`No practice for ${Math.floor(inactiveDays)} days.`);
  }
  if (ev.recentFlashcardLapses >= R.revisionFlashcardLapses) {
    reasons.push(`${ev.recentFlashcardLapses} flashcards forgotten in the last two weeks.`);
  }
  if (reasons.length) return { ...base, state: "needs_revision", reasons };

  if (level === "mastered") {
    reasons.push(
      `${attempts.length} marked attempts on ${distinctDays} days, recent accuracy ${Math.round((recent ?? 0) * 100)}%, best exam-conditions score ${Math.round((bestExam ?? 0) * 100)}%.`,
    );
  } else if (level === "applied") {
    reasons.push(`${attempts.length} marked attempts across ${distinctQuestions} questions, recent accuracy ${Math.round((recent ?? 0) * 100)}%.`);
    const missing: string[] = [];
    if (attempts.length < R.masteredMinAttempts) missing.push(`${R.masteredMinAttempts - attempts.length} more attempts`);
    if (distinctDays < R.masteredMinDays) missing.push("practice on another day");
    if ((recent ?? 0) < R.masteredMinAccuracy) missing.push(`recent accuracy of ${Math.round(R.masteredMinAccuracy * 100)}%`);
    if (bestExam === null || bestExam < R.masteredExamMinScore) missing.push(`an exam-conditions attempt of ${Math.round(R.masteredExamMinScore * 100)}% or more`);
    if (missing.length) reasons.push(`For mastery: ${missing.join(", ")}.`);
  } else {
    reasons.push(`Best score ${Math.round((best ?? 0) * 100)}% on ${attempts.length} marked attempt${attempts.length === 1 ? "" : "s"}.`);
  }
  return { ...base, state: level, reasons };
}

/** Ordering used to rank weak topics: lower is weaker. */
export const MASTERY_RANK: Record<MasteryState, number> = {
  needs_revision: 0,
  not_started: 1,
  studying: 2,
  studied: 3,
  understood: 4,
  applied: 5,
  mastered: 6,
};

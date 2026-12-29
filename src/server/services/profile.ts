import { and, asc, desc, eq, gte, inArray, isNotNull, lt, ne, sql } from "drizzle-orm";
import { subjectConfig } from "@shared/subjects";
import type { Db } from "../db/client";
import { attempts, learningEvents, learningSessions, markings, mistakes, questions, subjects, topicProgress, topics, units } from "../db/schema";
import { MASTERY_LABELS, MISTAKE_LABELS, type MasteryState, type MistakeCategory } from "@shared/constants";
import { flashcardStats } from "./flashcards";
import { unitSummary, weakTopics, type UnitProgressSummary, type WeakTopic } from "./progress";
import { TopicTree } from "./topicTree";
import { eventInSubject, sessionInSubject } from "./subjectScope";

// The learning profile: everything the tutor and the Progress page know about the student in one
// subject, computed from stored results. Nothing here is estimated or invented.

const DAY = 86_400_000;

export interface UnitTrend {
  last30: { attempts: number; averageScore: number | null };
  previous30: { attempts: number; averageScore: number | null };
}

export interface RepeatedMistake {
  unitId: string;
  shortCode: string;
  category: MistakeCategory;
  label: string;
  count: number;
  examples: string[];
}

export interface Recommendation {
  kind: "resume" | "revise_topic" | "flashcards" | "practise_topic" | "review_mistakes" | "exam_soon" | "start_topic";
  title: string;
  reason: string;
  unitId?: string;
  topicIds?: string[];
  sessionId?: string;
  priority: number;
}

function unitTrend(db: Db, unitId: string, now: Date): UnitTrend {
  const window = (from: number, to: number) => {
    const r = db
      .select({ n: sql<number>`count(*)`, avg: sql<number | null>`avg(${attempts.score})` })
      .from(attempts)
      .innerJoin(questions, eq(questions.id, attempts.questionId))
      .where(
        and(
          eq(questions.unitId, unitId),
          eq(attempts.status, "marked"),
          isNotNull(attempts.score),
          gte(attempts.submittedAt, new Date(now.getTime() - from * DAY)),
          lt(attempts.submittedAt, new Date(now.getTime() - to * DAY)),
        ),
      )
      .get()!;
    return { attempts: r.n, averageScore: r.n ? r.avg : null };
  };
  return { last30: window(30, 0), previous30: window(60, 30) };
}

export function repeatedMistakes(db: Db, subjectId: string, now = new Date(), minCount = 2): RepeatedMistake[] {
  const since = new Date(now.getTime() - 60 * DAY);
  const rows = db
    .select({ unitId: mistakes.unitId, shortCode: units.shortCode, category: mistakes.category, n: sql<number>`count(*)` })
    .from(mistakes)
    .innerJoin(units, eq(units.id, mistakes.unitId))
    .where(and(eq(units.subjectId, subjectId), eq(mistakes.resolved, false), gte(mistakes.createdAt, since)))
    .groupBy(mistakes.unitId, mistakes.category)
    .having(sql`count(*) >= ${minCount}`)
    .orderBy(desc(sql`count(*)`))
    .all();
  return rows.map((r) => {
    const examples = db
      .select({ d: mistakes.description })
      .from(mistakes)
      .where(and(eq(mistakes.unitId, r.unitId), eq(mistakes.category, r.category), eq(mistakes.resolved, false)))
      .orderBy(desc(mistakes.createdAt))
      .limit(6)
      .all()
      .map((e) => e.d)
      .filter((d, i, all) => all.indexOf(d) === i)
      .slice(0, 3);
    return {
      unitId: r.unitId,
      shortCode: r.shortCode,
      category: r.category as MistakeCategory,
      label: MISTAKE_LABELS[r.category as MistakeCategory] ?? r.category,
      count: r.n,
      examples,
    };
  });
}

/** Marked long answers of one subject (essays and extended source answers), oldest first. Subjects without essays have none. */
export function essayTrend(db: Db, subjectId: string, limit = 12) {
  const minMarks = subjectConfig(subjectId)?.essayMarks;
  if (!minMarks) return [];
  const rows = db
    .select({
      attemptId: attempts.id,
      questionTitle: questions.title,
      unitId: questions.unitId,
      marksAwarded: attempts.marksAwarded,
      marksAvailable: attempts.marksAvailable,
      score: attempts.score,
      at: attempts.submittedAt,
    })
    .from(attempts)
    .innerJoin(questions, eq(questions.id, attempts.questionId))
    .innerJoin(units, eq(units.id, questions.unitId))
    .where(and(eq(units.subjectId, subjectId), eq(attempts.status, "marked"), gte(questions.marks, minMarks)))
    .orderBy(desc(attempts.submittedAt))
    .limit(limit)
    .all();
  return rows.reverse();
}

export function recommendations(db: Db, subjectId: string, now = new Date()): Recommendation[] {
  const recs: Recommendation[] = [];
  const unitRows = db.select().from(units).where(and(ne(units.status, "excluded"), eq(units.subjectId, subjectId))).all();
  const unitById = new Map(unitRows.map((u) => [u.id, u]));

  const active = db
    .select()
    .from(learningSessions)
    .where(and(sessionInSubject(db, subjectId), eq(learningSessions.status, "active")))
    .orderBy(desc(learningSessions.lastActivityAt))
    .limit(2)
    .all();
  for (const s of active) {
    recs.push({ kind: "resume", title: `Resume: ${s.title}`, reason: `Last activity ${s.lastActivityAt.toISOString().slice(0, 10)}.`, sessionId: s.id, priority: 90 });
  }

  const cards = flashcardStats(db, subjectId, now);
  if (cards.dueNow > 0) {
    recs.push({ kind: "flashcards", title: `Review ${cards.dueNow} due flashcard${cards.dueNow === 1 ? "" : "s"}`, reason: "Reviewing on the due date keeps recall above 90%.", priority: 80 });
  }

  for (const w of weakTopics(db, { subjectId, limit: 6 })) {
    const u = unitById.get(w.unitId);
    const label = `${u?.shortCode ?? w.unitId} ${w.code} ${w.title}`;
    if (w.state === "needs_revision") {
      recs.push({ kind: "revise_topic", title: `Revise ${label}`, reason: w.reasons.join(" "), unitId: w.unitId, topicIds: [w.topicId], priority: 75 });
    } else {
      recs.push({ kind: "practise_topic", title: `Practise ${label}`, reason: w.reasons.join(" "), unitId: w.unitId, topicIds: [w.topicId], priority: 65 });
    }
  }

  for (const m of repeatedMistakes(db, subjectId, now, 3).slice(0, 3)) {
    recs.push({
      kind: "review_mistakes",
      title: `Review ${m.shortCode} mistakes: ${m.label.toLowerCase()}`,
      reason: `${m.count} unresolved mistakes of this type in the last 60 days.`,
      unitId: m.unitId,
      priority: 60,
    });
  }

  for (const u of unitRows) {
    if (!u.examDate) continue;
    const days = Math.ceil((new Date(u.examDate).getTime() - now.getTime()) / DAY);
    if (days < 0 || days > 75) continue;
    const s = unitSummary(db, u.id);
    const notYet = s.total - (s.counts.understood + s.counts.applied + s.counts.mastered);
    if (notYet > 0) {
      recs.push({
        kind: "exam_soon",
        title: `${u.shortCode} exam in ${days} day${days === 1 ? "" : "s"}`,
        reason: `${notYet} of ${s.total} topics are not yet at "understood" or better.`,
        unitId: u.id,
        priority: 85 - Math.min(20, Math.floor(days / 5)),
      });
    }
  }

  // Next topic in specification order, in units the student has already started.
  const started = db
    .select({ unitId: topicProgress.unitId })
    .from(topicProgress)
    .where(ne(topicProgress.state, "not_started"))
    .groupBy(topicProgress.unitId)
    .all()
    .map((r) => r.unitId)
    .filter((id) => unitById.has(id));
  for (const unitId of started.slice(0, 4)) {
    const tree = TopicTree.load(db, unitId);
    const progress = new Map(db.select().from(topicProgress).where(eq(topicProgress.unitId, unitId)).all().map((p) => [p.topicId, p.state]));
    const next = tree.leaves().find((l) => (progress.get(l.id) ?? "not_started") === "not_started");
    if (next) {
      recs.push({
        kind: "start_topic",
        title: `Start ${unitById.get(unitId)?.shortCode} ${next.code} ${next.title}`,
        reason: "Next topic in specification order that you have not started.",
        unitId,
        topicIds: [next.id],
        priority: 40,
      });
    }
  }
  return recs.sort((a, b) => b.priority - a.priority);
}

export interface SuggestedTopic {
  unitId: string;
  topicId: string;
  unitShortCode: string;
  code: string;
  title: string;
  reason: string;
}

/**
 * The one topic to study next: the weakest topic if marked work shows one, otherwise the next topic
 * not started yet. Units with an exam coming come first, then the unit studied last.
 */
export function suggestedTopic(db: Db, subjectId: string, now = new Date()): SuggestedTopic | null {
  const rows = db.select().from(units).where(and(eq(units.subjectId, subjectId), ne(units.status, "excluded"))).orderBy(units.sortOrder).all();
  const byId = new Map(rows.map((u) => [u.id, u]));
  const weak = weakTopics(db, { subjectId, limit: 1 })[0];
  if (weak) return { unitId: weak.unitId, topicId: weak.topicId, unitShortCode: byId.get(weak.unitId)?.shortCode ?? weak.unitId, code: weak.code, title: weak.title, reason: weak.reasons.join(" ") };

  const today = now.toISOString().slice(0, 10);
  const exam = (u: (typeof rows)[number]) => (u.examDate && u.examDate >= today ? u.examDate : "9999");
  const lastStudied = new Map<string, number>();
  for (const p of db.select().from(topicProgress).where(ne(topicProgress.state, "not_started")).all()) {
    lastStudied.set(p.unitId, Math.max(lastStudied.get(p.unitId) ?? 0, p.lastActivityAt?.getTime() ?? 0));
  }
  const taken = rows.filter((u) => u.status === "included");
  const ordered = [...(taken.length ? taken : rows)].sort(
    (a, b) => exam(a).localeCompare(exam(b)) || (lastStudied.get(b.id) ?? 0) - (lastStudied.get(a.id) ?? 0) || a.sortOrder - b.sortOrder,
  );
  for (const u of ordered) {
    // Until the unit's options are chosen there is no telling which topics are the student's.
    if (unitSummary(db, u.id).optionNotSelected) continue;
    const done = new Set(
      db
        .select({ topicId: topicProgress.topicId })
        .from(topicProgress)
        .where(and(eq(topicProgress.unitId, u.id), ne(topicProgress.state, "not_started")))
        .all()
        .map((p) => p.topicId),
    );
    const next = TopicTree.load(db, u.id).leaves().find((l) => !done.has(l.id));
    if (!next) continue;
    return {
      unitId: u.id,
      topicId: next.id,
      unitShortCode: u.shortCode,
      code: next.code,
      title: next.title,
      reason: done.size ? `The next topic in ${u.shortCode} you have not started.` : `The first topic in ${u.shortCode}.`,
    };
  }
  return null;
}

export interface LearningProfile {
  generatedAt: string;
  units: (UnitProgressSummary & { shortCode: string; name: string; subjectId: string; status: string; examDate: string | null; trend: UnitTrend })[];
  weakTopics: WeakTopic[];
  repeatedMistakes: RepeatedMistake[];
  essayTrend: ReturnType<typeof essayTrend>;
  flashcards: ReturnType<typeof flashcardStats>;
  recommendations: Recommendation[];
  totals: { markedAttempts: number; averageScore: number | null; studyDaysLast30: number };
}

export function learningProfile(db: Db, subjectId: string, now = new Date()): LearningProfile {
  const unitRows = db
    .select()
    .from(units)
    .innerJoin(subjects, eq(subjects.id, units.subjectId))
    .where(and(ne(units.status, "excluded"), eq(units.subjectId, subjectId)))
    .orderBy(asc(subjects.sortOrder), asc(units.sortOrder))
    .all();
  const totals = db
    .select({ n: sql<number>`count(*)`, avg: sql<number | null>`avg(${attempts.score})` })
    .from(attempts)
    .innerJoin(questions, eq(questions.id, attempts.questionId))
    .innerJoin(units, eq(units.id, questions.unitId))
    .where(and(eq(units.subjectId, subjectId), eq(attempts.status, "marked"), isNotNull(attempts.score)))
    .get()!;
  const studyDays = db
    .select({ n: sql<number>`count(distinct date(${learningEvents.createdAt} / 1000, 'unixepoch'))` })
    .from(learningEvents)
    .where(and(gte(learningEvents.createdAt, new Date(now.getTime() - 30 * DAY)), eventInSubject(db, subjectId)))
    .get()!;
  return {
    generatedAt: now.toISOString(),
    units: unitRows.map(({ units: u }) => ({
      ...unitSummary(db, u.id),
      shortCode: u.shortCode,
      name: u.name,
      subjectId: u.subjectId,
      status: u.status,
      examDate: u.examDate,
      trend: unitTrend(db, u.id, now),
    })),
    weakTopics: weakTopics(db, { subjectId, limit: 10 }),
    repeatedMistakes: repeatedMistakes(db, subjectId, now),
    essayTrend: essayTrend(db, subjectId),
    flashcards: flashcardStats(db, subjectId, now),
    recommendations: recommendations(db, subjectId, now),
    totals: { markedAttempts: totals.n, averageScore: totals.n ? totals.avg : null, studyDaysLast30: studyDays.n },
  };
}

const pct = (x: number | null | undefined) => (x == null ? "n/a" : `${Math.round(x * 100)}%`);

/**
 * Compact text version of the profile for the tutor. Deterministic for the same data, so the
 * server can tell when it changed and only send a new copy then.
 */
export function profileDigest(db: Db, subjectId: string, now = new Date()): string {
  const p = learningProfile(db, subjectId, now);
  const subject = db.select({ name: subjects.name }).from(subjects).where(eq(subjects.id, subjectId)).get()?.name ?? subjectId;
  const lines: string[] = [];
  lines.push(`Learning profile for ${subject}, computed from stored results on ${now.toISOString().slice(0, 10)}.`);
  lines.push(`Marked attempts: ${p.totals.markedAttempts}, average score ${pct(p.totals.averageScore)}. Study days in the last 30 days: ${p.totals.studyDaysLast30}.`);
  lines.push("", "Units (coverage = topics understood or better):");
  for (const u of p.units) {
    const t = u.trend;
    const trend =
      t.last30.averageScore != null && t.previous30.averageScore != null
        ? `, last 30 days ${pct(t.last30.averageScore)} over ${t.last30.attempts} attempts vs previous 30 days ${pct(t.previous30.averageScore)} over ${t.previous30.attempts}`
        : t.last30.attempts
          ? `, last 30 days ${pct(t.last30.averageScore)} over ${t.last30.attempts} attempts`
          : "";
    const exam = u.examDate ? `, exam ${u.examDate}` : "";
    const opt = u.optionNotSelected ? ", option not chosen yet" : "";
    lines.push(`- ${u.shortCode} ${u.name} (${u.status}): coverage ${pct(u.coverage)}, mastered ${pct(u.mastery)}, ${u.attempts} marked attempts${trend}${exam}${opt}.`);
  }
  if (p.weakTopics.length) {
    lines.push("", "Weakest topics:");
    for (const w of p.weakTopics) {
      const unit = p.units.find((u) => u.unitId === w.unitId);
      lines.push(`- ${unit?.shortCode ?? w.unitId} ${w.code} ${w.title}: ${MASTERY_LABELS[w.state]}, recent accuracy ${pct(w.recentAccuracy)}, ${w.attempts} attempts. ${w.reasons.join(" ")}`);
    }
  } else {
    lines.push("", "Weakest topics: none identified from marked work yet.");
  }
  if (p.repeatedMistakes.length) {
    lines.push("", "Repeated mistakes (unresolved, last 60 days):");
    for (const m of p.repeatedMistakes.slice(0, 8)) {
      lines.push(`- ${m.shortCode}: ${m.label} x${m.count}. Examples: ${m.examples.map((e) => `"${e}"`).join("; ")}`);
    }
  }
  if (p.essayTrend.length) {
    lines.push("", `${subject} extended answers, oldest to newest:`);
    lines.push(p.essayTrend.map((e) => `${e.at?.toISOString().slice(0, 10)} ${e.marksAwarded}/${e.marksAvailable}`).join(", "));
  }
  const f = p.flashcards;
  lines.push("", `Flashcards: ${f.total} active, ${f.dueNow} due now, 30-day recall ${pct(f.last30Days.retention)} (${f.last30Days.remembered} remembered, ${f.last30Days.forgotten} forgotten).`);
  if (p.recommendations.length) {
    lines.push("", "Suggested next steps (computed by the app):");
    for (const r of p.recommendations.slice(0, 6)) lines.push(`- ${r.title}. ${r.reason}`);
  }
  return lines.join("\n");
}

/** Detail for the unit or topic on screen. Small, so it is sent with every tutor turn. */
export function focusDigest(db: Db, focus: { unitId?: string | null; topicId?: string | null }): string {
  if (focus.topicId) return topicFocus(db, focus.topicId);
  if (focus.unitId) return unitFocus(db, focus.unitId);
  return "";
}

function unitFocus(db: Db, unitId: string): string {
  const u = db.select().from(units).where(eq(units.id, unitId)).get();
  if (!u) return "";
  const rows = db
    .select({ code: topics.code, title: topics.title, state: topicProgress.state, acc: topicProgress.recentAccuracy })
    .from(topicProgress)
    .innerJoin(topics, eq(topics.id, topicProgress.topicId))
    .where(and(eq(topicProgress.unitId, unitId), ne(topicProgress.state, "not_started")))
    .orderBy(asc(topics.sortOrder))
    .all();
  if (!rows.length) return `Current unit ${u.shortCode}: no recorded activity yet.`;
  return [`Current unit ${u.shortCode} topic states:`, ...rows.map((r) => `- ${r.code} ${r.title}: ${MASTERY_LABELS[r.state as MasteryState]}${r.acc != null ? `, ${pct(r.acc)}` : ""}`)].join("\n");
}

function topicFocus(db: Db, topicId: string): string {
  const t = db.select().from(topics).where(eq(topics.id, topicId)).get();
  if (!t) return "";
  const p = db.select().from(topicProgress).where(eq(topicProgress.topicId, topicId)).get();
  const recent = db
    .select({ category: mistakes.category, description: mistakes.description, at: mistakes.createdAt })
    .from(mistakes)
    .where(eq(mistakes.topicId, topicId))
    .orderBy(desc(mistakes.createdAt))
    .limit(6)
    .all();
  const lines = [`Current topic ${t.code} ${t.title}: ${p ? MASTERY_LABELS[p.state as MasteryState] : "Not started"}${p?.recentAccuracy != null ? `, recent accuracy ${pct(p.recentAccuracy)}` : ""}, ${p?.attemptsCount ?? 0} marked attempts.`];
  if (p?.reasons?.length) lines.push(`Status detail: ${p.reasons.join(" ")}`);
  if (recent.length) {
    lines.push("Recent mistakes on this topic:");
    for (const m of recent) lines.push(`- ${m.at.toISOString().slice(0, 10)} ${MISTAKE_LABELS[m.category as MistakeCategory] ?? m.category}: ${m.description}`);
  }
  return lines.join("\n");
}

/** Latest marking per attempt for a set of attempts. */
export function latestMarkings(db: Db, attemptIds: string[]) {
  if (!attemptIds.length) return new Map<string, typeof markings.$inferSelect>();
  const rows = db.select().from(markings).where(inArray(markings.attemptId, attemptIds)).orderBy(asc(markings.createdAt)).all();
  return new Map(rows.map((r) => [r.attemptId, r]));
}

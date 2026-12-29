import { and, asc, desc, eq, gte, inArray, lte, ne, or, sql, type SQL } from "drizzle-orm";
import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from "ts-fsrs";
import type { Db } from "../db/client";
import { flashcardReviews, flashcards, topicProgress, topics, units } from "../db/schema";
import { newId, sha256 } from "../lib/ids";
import { badRequest, notFound } from "../lib/http";
import { logEvent } from "./events";
import { rememberDeletedCard } from "./builtInCards";
import { getSetting } from "./settings";
import { requireSubject, subjectUnitIds } from "./subjectScope";
import { optionKeys } from "./topicTree";
import type { FlashcardSource } from "@shared/constants";

// Spaced repetition with FSRS (ts-fsrs). Cards belong to one unit and optionally one topic of
// that unit; the composite foreign key on (topic_id, unit_id) enforces it in the database.

export const FLASHCARD_DEFAULTS = { retention: 0.9, maximumIntervalDays: 365, newPerDay: 20 };

export function scheduler(db: Db) {
  const retention = Number(getSetting(db, "flashcards.retention", FLASHCARD_DEFAULTS.retention));
  return fsrs({
    request_retention: Math.min(0.97, Math.max(0.75, retention || FLASHCARD_DEFAULTS.retention)),
    maximum_interval: FLASHCARD_DEFAULTS.maximumIntervalDays,
    enable_fuzz: true,
  });
}

/** Normalised text used to detect duplicates: case, spacing, punctuation and markdown removed. */
export function normaliseCardText(text: string): string {
  return text
    .toLowerCase()
    .replace(/\\(text|mathrm|textbf|mathbf)\{([^}]*)\}/g, "$2")
    .replace(/[*_`#>$\\{}()[\],.;:!?'"]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function dedupKey(front: string): string {
  return sha256(normaliseCardText(front)).slice(0, 40);
}

function wordSet(text: string) {
  return new Set(
    normaliseCardText(text)
      .split(" ")
      .filter((w) => w.length > 2),
  );
}

/** Jaccard similarity of the word sets of two card fronts. */
export function frontSimilarity(a: string, b: string): number {
  const A = wordSet(a);
  const B = wordSet(b);
  if (!A.size || !B.size) return normaliseCardText(a) === normaliseCardText(b) ? 1 : 0;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter / (A.size + B.size - inter);
}

const NEAR_DUPLICATE = 0.85;
/** A near-identical front only counts as a duplicate when the answer is also close. Distinct cards
 * can share most of their front (for example two formulas from one subtopic). */
const NEAR_DUPLICATE_BACK = 0.6;

/** True when an existing card asks the same thing with the same answer. */
export function isNearDuplicate(existing: { front: string; back: string }, candidate: { front: string; back: string }): boolean {
  return frontSimilarity(existing.front, candidate.front) >= NEAR_DUPLICATE && frontSimilarity(existing.back, candidate.back) >= NEAR_DUPLICATE_BACK;
}

export interface NewCardInput {
  unitId: string;
  topicId?: string | null;
  front: string;
  back: string;
  explanation?: string | null;
  source: FlashcardSource;
  sourceRef?: string | null;
}

export type CreateResult = { status: "created"; card: typeof flashcards.$inferSelect } | { status: "duplicate"; existingId: string };

export function createCard(db: Db, input: NewCardInput, now = new Date()): CreateResult {
  const front = input.front.trim();
  const back = input.back.trim();
  if (!front || !back) throw badRequest("A card needs a front and a back.");
  if (front.length > 2000 || back.length > 4000) throw badRequest("Card text is too long.");
  const unit = db.select({ id: units.id }).from(units).where(eq(units.id, input.unitId)).get();
  if (!unit) throw notFound("Unit");
  if (input.topicId) {
    const t = db.select({ unitId: topics.unitId }).from(topics).where(eq(topics.id, input.topicId)).get();
    if (!t) throw notFound("Topic");
    if (t.unitId !== input.unitId) throw badRequest(`Topic ${input.topicId} is not part of unit ${input.unitId}.`);
  }
  const key = dedupKey(front);
  const exact = db
    .select({ id: flashcards.id })
    .from(flashcards)
    .where(and(eq(flashcards.unitId, input.unitId), eq(flashcards.dedupKey, key)))
    .get();
  if (exact) return { status: "duplicate", existingId: exact.id };
  const sameUnit = db.select({ id: flashcards.id, front: flashcards.front, back: flashcards.back }).from(flashcards).where(eq(flashcards.unitId, input.unitId)).all();
  const near = sameUnit.find((c) => isNearDuplicate(c, { front, back }));
  if (near) return { status: "duplicate", existingId: near.id };

  const empty = createEmptyCard(now);
  const row = {
    id: newId(),
    unitId: input.unitId,
    topicId: input.topicId ?? null,
    front,
    back,
    explanation: input.explanation?.trim() || null,
    source: input.source,
    sourceRef: input.sourceRef ?? null,
    dedupKey: key,
    ...fromFsrs(empty),
    createdAt: now,
    updatedAt: now,
  };
  db.insert(flashcards).values(row).run();
  return { status: "created", card: db.select().from(flashcards).where(eq(flashcards.id, row.id)).get()! };
}

export function createCards(db: Db, inputs: NewCardInput[], now = new Date()) {
  const created: (typeof flashcards.$inferSelect)[] = [];
  const duplicates: { front: string; existingId: string }[] = [];
  db.$client.transaction(() => {
    for (const input of inputs) {
      const r = createCard(db, input, now);
      if (r.status === "created") created.push(r.card);
      else duplicates.push({ front: input.front, existingId: r.existingId });
    }
  })();
  if (created.length) {
    const unitId = created[0].unitId;
    logEvent(db, { type: "flashcards.created", unitId, payload: { count: created.length, source: inputs[0]?.source } });
  }
  return { created, duplicates };
}

export function updateCard(db: Db, id: string, patch: { front?: string; back?: string; explanation?: string | null; topicId?: string | null; suspended?: boolean }) {
  const card = db.select().from(flashcards).where(eq(flashcards.id, id)).get();
  if (!card) throw notFound("Flashcard");
  const next: Partial<typeof flashcards.$inferInsert> = { updatedAt: new Date() };
  if (patch.front !== undefined) {
    const front = patch.front.trim();
    if (!front) throw badRequest("The front cannot be empty.");
    const key = dedupKey(front);
    const clash = db
      .select({ id: flashcards.id })
      .from(flashcards)
      .where(and(eq(flashcards.unitId, card.unitId), eq(flashcards.dedupKey, key), ne(flashcards.id, id)))
      .get();
    if (clash) throw badRequest("Another card in this unit already has this front.");
    next.front = front;
    next.dedupKey = key;
  }
  if (patch.back !== undefined) {
    if (!patch.back.trim()) throw badRequest("The back cannot be empty.");
    next.back = patch.back.trim();
  }
  if (patch.explanation !== undefined) next.explanation = patch.explanation?.trim() || null;
  if (patch.suspended !== undefined) next.suspended = patch.suspended;
  if (patch.topicId !== undefined) {
    if (patch.topicId) {
      const t = db.select({ unitId: topics.unitId }).from(topics).where(eq(topics.id, patch.topicId)).get();
      if (!t || t.unitId !== card.unitId) throw badRequest("The topic must belong to the card's unit.");
    }
    next.topicId = patch.topicId;
  }
  db.update(flashcards).set(next).where(eq(flashcards.id, id)).run();
  return db.select().from(flashcards).where(eq(flashcards.id, id)).get()!;
}

export function deleteCard(db: Db, id: string) {
  const card = db.select({ source: flashcards.source }).from(flashcards).where(eq(flashcards.id, id)).get();
  if (!card) throw notFound("Flashcard");
  db.delete(flashcards).where(eq(flashcards.id, id)).run();
  if (card.source === "built_in") rememberDeletedCard(db, id);
}

type CardRow = typeof flashcards.$inferSelect;

function toFsrs(c: CardRow): Card {
  return {
    due: c.due,
    stability: c.stability,
    difficulty: c.difficulty,
    elapsed_days: c.elapsedDays,
    scheduled_days: c.scheduledDays,
    learning_steps: c.learningSteps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state as State,
    last_review: c.lastReview ?? undefined,
  };
}

function fromFsrs(c: Card) {
  return {
    due: c.due,
    stability: c.stability,
    difficulty: c.difficulty,
    elapsedDays: c.elapsed_days,
    scheduledDays: c.scheduled_days,
    learningSteps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state as number,
    lastReview: c.last_review ?? null,
  };
}

export const RATINGS = { again: Rating.Again, hard: Rating.Hard, good: Rating.Good, easy: Rating.Easy } as const;

/** How long until the card comes back for each possible answer, in milliseconds. Shown on the rating buttons. */
export function previewIntervals(db: Db, card: CardRow, now = new Date()) {
  const preview = scheduler(db).repeat(toFsrs(card), now);
  const out: Record<string, number> = {};
  for (const [name, grade] of Object.entries(RATINGS)) {
    out[name] = preview[grade as Grade].card.due.getTime() - now.getTime();
  }
  return out;
}

export function reviewCard(db: Db, cardId: string, rating: Grade, opts: { durationMs?: number; sessionId?: string | null; now?: Date } = {}) {
  const now = opts.now ?? new Date();
  const card = db.select().from(flashcards).where(eq(flashcards.id, cardId)).get();
  if (!card) throw notFound("Flashcard");
  const result = scheduler(db).next(toFsrs(card), now, rating);
  db.$client.transaction(() => {
    db.update(flashcards)
      .set({ ...fromFsrs(result.card), updatedAt: now })
      .where(eq(flashcards.id, cardId))
      .run();
    db.insert(flashcardReviews)
      .values({
        id: newId(),
        cardId,
        rating,
        stateBefore: card.state,
        stateAfter: result.card.state,
        stabilityAfter: result.card.stability,
        difficultyAfter: result.card.difficulty,
        scheduledDays: result.card.scheduled_days,
        elapsedDays: result.log.elapsed_days,
        durationMs: opts.durationMs ?? null,
        reviewedAt: now,
      })
      .run();
  })();
  logEvent(db, {
    type: "flashcard.reviewed",
    sessionId: opts.sessionId,
    unitId: card.unitId,
    topicId: card.topicId,
    refId: cardId,
    payload: { rating, lapse: rating === Rating.Again && card.state === State.Review },
  });
  return db.select().from(flashcards).where(eq(flashcards.id, cardId)).get()!;
}

export const QUEUE_KINDS = ["due", "topic", "unit", "subject", "difficult", "recent_failed", "all"] as const;
export type QueueKind = (typeof QUEUE_KINDS)[number];

export interface QueueOptions {
  kind: QueueKind;
  unitIds?: string[];
  topicIds?: string[];
  subjectId?: string;
  limit?: number;
  now?: Date;
}

/** Topic ids including every descendant (subtopics, key topics within an option). */
export function expandTopicIds(db: Db, topicIds: string[]): string[] {
  if (!topicIds.length) return [];
  const all = new Set(topicIds);
  let frontier = topicIds;
  for (let depth = 0; depth < 4 && frontier.length; depth++) {
    const children = db.select({ id: topics.id }).from(topics).where(inArray(topics.parentId, frontier)).all();
    frontier = children.map((c) => c.id).filter((id) => !all.has(id));
    frontier.forEach((id) => all.add(id));
  }
  return [...all];
}

function includedUnitIds(db: Db, subjectId: string) {
  const rows = db
    .select({ id: units.id })
    .from(units)
    .where(and(ne(units.status, "excluded"), eq(units.subjectId, subjectId)))
    .all();
  return rows.map((r) => r.id);
}

function startOfToday(now: Date) {
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Units with options have built-in cards for every option. Only the chosen options' cards are shown,
 * and none of them until one is chosen. Cards the student made always count.
 */
function inChosenOption(db: Db): SQL {
  const chosen = sql.join(["", ...optionKeys(db, "chosen")].map((k) => sql`${k}`), sql`, `);
  return sql`(${flashcards.source} <> 'built_in' or not exists (
    select 1 from ${topics} t where t.id = ${flashcards.topicId} and t.option_code is not null and t.unit_id || '|' || t.option_code not in (${chosen})))`;
}

/** How many new cards may still be brought in today. The allowance is per subject. */
function newAllowance(db: Db, subjectId: string, now: Date) {
  const perDay = Number(getSetting(db, "flashcards.newPerDay", FLASHCARD_DEFAULTS.newPerDay));
  const today = db
    .select({ n: sql<number>`count(*)` })
    .from(flashcardReviews)
    .innerJoin(flashcards, eq(flashcards.id, flashcardReviews.cardId))
    .where(and(eq(flashcardReviews.stateBefore, State.New), gte(flashcardReviews.reviewedAt, startOfToday(now)), inArray(flashcards.unitId, subjectUnitIds(db, subjectId))))
    .get()!.n;
  return Math.max(0, perDay - today);
}

export function buildQueue(db: Db, opts: QueueOptions): CardRow[] {
  const now = opts.now ?? new Date();
  const limit = Math.min(Math.max(opts.limit ?? 50, 1), 200);
  // A queue belongs to one subject. Units or topics from two subjects are refused.
  const subjectId = requireSubject(db, opts);
  const scopeUnits = opts.unitIds?.length ? opts.unitIds : includedUnitIds(db, subjectId);
  if (!scopeUnits.length) return [];
  const topicScope = opts.topicIds?.length ? expandTopicIds(db, opts.topicIds) : null;
  const base = and(
    eq(flashcards.suspended, false),
    inArray(flashcards.unitId, scopeUnits),
    // Asking for a topic by name shows its cards, whichever option it belongs to.
    topicScope ? inArray(flashcards.topicId, topicScope) : inChosenOption(db),
  );

  switch (opts.kind) {
    case "due": {
      const learned = db
        .select()
        .from(flashcards)
        .where(and(base, ne(flashcards.state, State.New), lte(flashcards.due, now)))
        .orderBy(asc(flashcards.due))
        .limit(limit)
        .all();
      const newRoom = Math.min(limit - learned.length, newAllowance(db, subjectId, now));
      // New cards: the student's own first, then built-in cards on topics already started, then the
      // unit with the nearest exam, then the order of the specification.
      const today = now.toISOString().slice(0, 10);
      const fresh = newRoom
        ? db
            .select({ card: flashcards })
            .from(flashcards)
            .innerJoin(units, eq(units.id, flashcards.unitId))
            .leftJoin(topicProgress, eq(topicProgress.topicId, flashcards.topicId))
            .where(and(base, eq(flashcards.state, State.New)))
            .orderBy(
              sql`${flashcards.source} = 'built_in'`,
              sql`coalesce(${topicProgress.state}, 'not_started') = 'not_started'`,
              sql`case when ${units.examDate} >= ${today} then ${units.examDate} else '9999' end`,
              asc(flashcards.createdAt),
            )
            .limit(newRoom)
            .all()
            .map((r) => r.card)
        : [];
      return [...learned, ...fresh];
    }
    case "topic":
    case "unit":
    case "subject":
    case "all": {
      // Review everything in scope: cards due, most overdue first, then new cards with the student's
      // own before the built-in ones, then cards not yet due.
      const at = now.getTime();
      return db
        .select()
        .from(flashcards)
        .where(base)
        .orderBy(
          sql`case when ${flashcards.due} > ${at} then 2 when ${flashcards.state} = ${State.New} then 1 else 0 end`,
          sql`${flashcards.state} = ${State.New} and ${flashcards.source} = 'built_in'`,
          asc(flashcards.due),
        )
        .limit(limit)
        .all();
    }
    case "difficult": {
      return db
        .select()
        .from(flashcards)
        .where(and(base, ne(flashcards.state, State.New), or(gte(flashcards.difficulty, 7), gte(flashcards.lapses, 2))))
        .orderBy(desc(flashcards.lapses), desc(flashcards.difficulty))
        .limit(limit)
        .all();
    }
    case "recent_failed": {
      const since = new Date(now.getTime() - 7 * 86_400_000);
      const failed = db
        .selectDistinct({ cardId: flashcardReviews.cardId })
        .from(flashcardReviews)
        .where(and(eq(flashcardReviews.rating, Rating.Again), gte(flashcardReviews.reviewedAt, since)))
        .all()
        .map((r) => r.cardId);
      if (!failed.length) return [];
      return db
        .select()
        .from(flashcards)
        .where(and(base, inArray(flashcards.id, failed)))
        .orderBy(asc(flashcards.due))
        .limit(limit)
        .all();
    }
  }
}

export function flashcardStats(db: Db, subjectId: string, now = new Date()) {
  const scope = includedUnitIds(db, subjectId);
  const mine = and(inArray(flashcards.unitId, scope.length ? scope : [""]), inChosenOption(db));
  const byState = db
    .select({ state: flashcards.state, n: sql<number>`count(*)` })
    .from(flashcards)
    .where(and(eq(flashcards.suspended, false), mine))
    .groupBy(flashcards.state)
    .all();
  const count = (s: State) => byState.find((r) => r.state === s)?.n ?? 0;
  const dueNow = db
    .select({ n: sql<number>`count(*)` })
    .from(flashcards)
    .where(and(eq(flashcards.suspended, false), ne(flashcards.state, State.New), lte(flashcards.due, now), mine))
    .get()!.n;
  const since30 = new Date(now.getTime() - 30 * 86_400_000);
  const reviews30 = db
    .select({ rating: flashcardReviews.rating, n: sql<number>`count(*)` })
    .from(flashcardReviews)
    .innerJoin(flashcards, eq(flashcards.id, flashcardReviews.cardId))
    .where(and(gte(flashcardReviews.reviewedAt, since30), mine))
    .groupBy(flashcardReviews.rating)
    .all();
  const forgotten = reviews30.find((r) => r.rating === Rating.Again)?.n ?? 0;
  const remembered = reviews30.filter((r) => r.rating !== Rating.Again).reduce((s, r) => s + r.n, 0);
  const reviewedToday = db
    .select({ n: sql<number>`count(*)` })
    .from(flashcardReviews)
    .innerJoin(flashcards, eq(flashcards.id, flashcardReviews.cardId))
    .where(and(gte(flashcardReviews.reviewedAt, startOfToday(now)), mine))
    .get()!.n;
  const perUnit = db
    .select({
      unitId: flashcards.unitId,
      total: sql<number>`count(*)`,
      due: sql<number>`sum(case when ${flashcards.state} != 0 and ${flashcards.due} <= ${now.getTime()} then 1 else 0 end)`,
      fresh: sql<number>`sum(case when ${flashcards.state} = 0 then 1 else 0 end)`,
    })
    .from(flashcards)
    .where(and(eq(flashcards.suspended, false), mine))
    .groupBy(flashcards.unitId)
    .all();
  const suspended = db.select({ n: sql<number>`count(*)` }).from(flashcards).where(and(eq(flashcards.suspended, true), mine)).get()!.n;
  return {
    total: byState.reduce((s, r) => s + r.n, 0),
    new: count(State.New),
    /** New cards the daily review would bring in now. */
    newToday: Math.min(count(State.New), newAllowance(db, subjectId, now)),
    learning: count(State.Learning) + count(State.Relearning),
    review: count(State.Review),
    suspended,
    dueNow,
    reviewedToday,
    last30Days: { remembered, forgotten, retention: remembered + forgotten ? remembered / (remembered + forgotten) : null },
    perUnit,
  };
}

/** Lapses ("Again" on a card that was in review) per topic since a date. */
export function lapsesByTopic(db: Db, since: Date): Map<string, number> {
  const rows = db
    .select({ topicId: flashcards.topicId, n: sql<number>`count(*)` })
    .from(flashcardReviews)
    .innerJoin(flashcards, eq(flashcards.id, flashcardReviews.cardId))
    .where(and(eq(flashcardReviews.rating, Rating.Again), eq(flashcardReviews.stateBefore, State.Review), gte(flashcardReviews.reviewedAt, since)))
    .groupBy(flashcards.topicId)
    .all();
  const map = new Map<string, number>();
  for (const r of rows) if (r.topicId) map.set(r.topicId, r.n);
  return map;
}

export function cardReviews(db: Db, cardId: string) {
  return db.select().from(flashcardReviews).where(eq(flashcardReviews.cardId, cardId)).orderBy(desc(flashcardReviews.reviewedAt)).all();
}

// ---------------------------------------------------------------------------------------------
// Formula cards built from the curriculum data. The formula list is written for this app (it is
// not copied from the Pearson formula booklet); cards are labelled with source "formula".

/** Splits "lhs = rhs" at the first top-level "=" (outside braces). */
export function splitFormula(latex: string): { lhs: string; rhs: string } | null {
  let depth = 0;
  for (let i = 0; i < latex.length; i++) {
    const ch = latex[i];
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
    else if (ch === "=" && depth === 0) {
      const lhs = latex.slice(0, i).trim();
      const rhs = latex.slice(i + 1).trim();
      if (lhs && rhs) return { lhs, rhs };
    }
  }
  return null;
}

export function formulaCardsForTopics(db: Db, unitId: string, topicIds?: string[]): NewCardInput[] {
  const rows = db
    .select()
    .from(topics)
    .where(and(eq(topics.unitId, unitId), topicIds?.length ? inArray(topics.id, expandTopicIds(db, topicIds)) : undefined))
    .orderBy(asc(topics.sortOrder))
    .all();
  const cards: NewCardInput[] = [];
  for (const t of rows) {
    for (const f of t.formulas) {
      const split = splitFormula(f);
      const front = split
        ? `${t.title}: complete the result\n\n$$${split.lhs} = \\;?$$`
        : `${t.title}: state the result that begins\n\n$$${f.slice(0, Math.max(8, Math.floor(f.length / 3)))}\\ldots$$`;
      cards.push({
        unitId,
        topicId: t.id,
        front,
        back: `$$${f}$$`,
        explanation: null,
        source: "formula",
        sourceRef: `${t.id}#${sha256(f).slice(0, 8)}`,
      });
    }
  }
  return cards;
}

export function cardsInScope(db: Db, filter: { subjectId?: string; unitId?: string; topicId?: string; source?: string; search?: string; limit?: number; offset?: number }) {
  const topicScope = filter.topicId ? expandTopicIds(db, [filter.topicId]) : null;
  const where = and(
    filter.unitId ? eq(flashcards.unitId, filter.unitId) : inArray(flashcards.unitId, subjectUnitIds(db, requireSubject(db, filter))),
    topicScope ? undefined : inChosenOption(db),
    topicScope ? inArray(flashcards.topicId, topicScope) : undefined,
    filter.source ? eq(flashcards.source, filter.source) : undefined,
    filter.search ? or(sql`${flashcards.front} like ${"%" + filter.search + "%"}`, sql`${flashcards.back} like ${"%" + filter.search + "%"}`) : undefined,
  );
  const rows = db
    .select()
    .from(flashcards)
    .where(where)
    // The student's own cards first, newest first. Built-in cards follow in specification order.
    .orderBy(sql`${flashcards.source} = 'built_in'`, sql`case when ${flashcards.source} = 'built_in' then ${flashcards.createdAt} else -${flashcards.createdAt} end`)
    .limit(Math.min(filter.limit ?? 100, 500))
    .offset(filter.offset ?? 0)
    .all();
  const total = db.select({ n: sql<number>`count(*)` }).from(flashcards).where(where).get()!.n;
  return { cards: rows, total };
}


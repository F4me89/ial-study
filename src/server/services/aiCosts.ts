import { and, eq, gte, inArray } from "drizzle-orm";
import { costUsd, PRICES_CHECKED, PRICES_SOURCE } from "@shared/aiPrices";
import type { Db } from "../db/client";
import { aiUsage, questions, units } from "../db/schema";

// What the AI has cost, worked out from the tokens of every request and Anthropic's prices.
// Anthropic's own bill is the one that counts: this is the app's sum of it, before tax.

type Row = typeof aiUsage.$inferSelect;

/** The cost of one request: kept with it, or worked out now for requests from before costs were kept. */
const costOf = (r: Row): number | null => r.costUsd ?? costUsd(r.model, r);

const sum = (rows: Row[]) => rows.reduce((t, r) => t + (costOf(r) ?? 0), 0);

/** Reading and marking an answer: what a marked question costs. */
const MARKING = ["transcription", "marking", "remark"];

export interface AiCosts {
  since: string;
  /** Dollars since then. */
  totalUsd: number;
  requests: number;
  /** Models the app has no price for. Their requests are not in the total. */
  unpriced: string[];
  /** The average cost of reading and marking one answer, and how many answers that is based on. */
  perAnswer: { averageUsd: number; answers: number } | null;
  /** The questions that cost most, with everything the AI did for them. */
  questions: { questionId: string; title: string; unit: string; costUsd: number; requests: number }[];
  features: { feature: string; model: string; requests: number; inputTokens: number; outputTokens: number; cacheReadTokens: number; cacheWriteTokens: number; costUsd: number | null }[];
  prices: { checked: string; source: string };
}

/** The total covers every subject. The list of questions is for the subject on screen only. */
export function aiCosts(db: Db, since: Date, subjectId?: string): AiCosts {
  const rows = db.select().from(aiUsage).where(gte(aiUsage.createdAt, since)).all();
  const group = <K>(list: Row[], key: (r: Row) => K) => {
    const m = new Map<K, Row[]>();
    for (const r of list) m.set(key(r), [...(m.get(key(r)) ?? []), r]);
    return m;
  };

  const features = [...group(rows, (r) => `${r.feature} ${r.model}`).values()].map((g) => ({
    feature: g[0].feature,
    model: g[0].model,
    requests: g.length,
    inputTokens: g.reduce((t, r) => t + r.inputTokens, 0),
    outputTokens: g.reduce((t, r) => t + r.outputTokens, 0),
    cacheReadTokens: g.reduce((t, r) => t + r.cacheReadTokens, 0),
    cacheWriteTokens: g.reduce((t, r) => t + r.cacheWriteTokens, 0),
    costUsd: g.every((r) => costOf(r) === null) ? null : sum(g),
  }));

  // Only answers that were marked: one that was read and never marked would pull the average down.
  const answers = [...group(rows.filter((r) => r.attemptId && MARKING.includes(r.feature)), (r) => r.attemptId).values()].filter((g) => g.some((r) => r.feature !== "transcription"));
  const byQuestion = [...group(rows.filter((r) => r.questionId), (r) => r.questionId!)].map(([questionId, g]) => ({ questionId, costUsd: sum(g), requests: g.length }));
  const ids = byQuestion.map((x) => x.questionId);
  const info = new Map(
    (ids.length
      ? db
          .select({ id: questions.id, title: questions.title, unit: units.shortCode })
          .from(questions)
          .innerJoin(units, eq(units.id, questions.unitId))
          .where(and(inArray(questions.id, ids), subjectId ? eq(units.subjectId, subjectId) : undefined))
          .all()
      : []
    ).map((q) => [q.id, q]),
  );

  return {
    since: since.toISOString(),
    totalUsd: sum(rows),
    requests: rows.length,
    unpriced: [...new Set(rows.filter((r) => costOf(r) === null).map((r) => r.model))],
    perAnswer: answers.length ? { averageUsd: sum(answers.flat()) / answers.length, answers: answers.length } : null,
    questions: byQuestion
      .sort((a, b) => b.costUsd - a.costUsd)
      .flatMap((x) => {
        const q = info.get(x.questionId);
        return q ? [{ ...x, title: q.title, unit: q.unit }] : [];
      })
      .slice(0, 20),
    features: features.sort((a, b) => (b.costUsd ?? 0) - (a.costUsd ?? 0)),
    prices: { checked: PRICES_CHECKED, source: PRICES_SOURCE },
  };
}

/** Everything the AI cost for one answer, or null when nothing is known. */
export function attemptCost(rows: Row[]): number | null {
  const known = rows.filter((r) => costOf(r) !== null);
  return known.length ? sum(known) : null;
}

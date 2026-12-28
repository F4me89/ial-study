// Prices for Claude, in US dollars per million tokens, from Anthropic's official pricing page.
// Prices change: when they do, update this table and the date.

export const PRICES_SOURCE = "https://platform.claude.com/docs/en/about-claude/pricing";
export const PRICES_CHECKED = "2026-12-28";

export interface ModelPrice {
  input: number;
  output: number;
  cacheRead: number;
  /** Writing to the cache that lasts five minutes, and the one that lasts an hour. */
  cacheWrite5m: number;
  cacheWrite1h: number;
}

const price = (input: number, output: number, cacheRead: number): ModelPrice => ({ input, output, cacheRead, cacheWrite5m: input * 1.25, cacheWrite1h: input * 2 });

const PRICES: Record<string, ModelPrice> = {
  "claude-fable-5-2": price(8, 40, 0.2),
  "claude-fable-5-1": price(10, 50, 0.25),
  "claude-fable-5": price(10, 50, 1),
  "claude-opus-5-6": price(4, 20, 0.2),
  "claude-opus-5-5": price(4, 20, 0.2),
  "claude-opus-5": price(5, 25, 0.5),
  "claude-opus-4-8": price(5, 25, 0.5),
  "claude-opus-4-7": price(5, 25, 0.5),
  "claude-opus-4-6": price(5, 25, 0.5),
  "claude-opus-4-5": price(5, 25, 0.5),
  "claude-sonnet-5-6": price(2, 10, 0.1),
  "claude-sonnet-5-5": price(2, 10, 0.1),
  "claude-sonnet-5": price(2, 10, 0.2),
  "claude-sonnet-4-6": price(3, 15, 0.3),
  "claude-haiku-5-5": price(0.1, 0.5, 0.01),
  "claude-haiku-4-5": price(1, 5, 0.1),
};

/** Claude Haiku 5.5 costs more when the prompt is over 100,000 tokens. */
const LONG_PROMPT: Record<string, { over: number; price: ModelPrice }> = {
  "claude-haiku-5-5": { over: 100_000, price: price(0.5, 2.5, 0.05) },
};

export interface TokenUse {
  /** Input tokens that were neither read from nor written to the cache. */
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  /** All tokens written to the cache, including the ones in cacheWrite1hTokens. */
  cacheWriteTokens: number;
  cacheWrite1hTokens?: number;
}

/** The price of a model, or null when the app does not know it. Dated IDs count as their model. */
export function priceOf(model: string, promptTokens = 0): ModelPrice | null {
  const id = model.replace(/-\d{8}$/, "");
  const long = LONG_PROMPT[id];
  return long && promptTokens > long.over ? long.price : (PRICES[id] ?? null);
}

/** What one request cost, in dollars before tax. null when the model's price is not known. */
export function costUsd(model: string, use: TokenUse): number | null {
  const p = priceOf(model, use.inputTokens + use.cacheReadTokens + use.cacheWriteTokens);
  if (!p) return null;
  const hour = Math.min(use.cacheWrite1hTokens ?? 0, use.cacheWriteTokens);
  return (use.inputTokens * p.input + use.outputTokens * p.output + use.cacheReadTokens * p.cacheRead + (use.cacheWriteTokens - hour) * p.cacheWrite5m + hour * p.cacheWrite1h) / 1_000_000;
}

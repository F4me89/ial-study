import { describe, expect, it } from "vitest";
import { costUsd, priceOf } from "../../src/shared/aiPrices";
import { usd } from "../../src/client/lib/format";

const use = (x: Partial<Parameters<typeof costUsd>[1]>) => ({ inputTokens: 0, outputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, ...x });

describe("AI prices", () => {
  it("adds up input, output and cached tokens at their own price", () => {
    expect(costUsd("claude-sonnet-5-5", use({ inputTokens: 1_000_000 }))).toBeCloseTo(2);
    expect(costUsd("claude-sonnet-5-5", use({ outputTokens: 1_000_000 }))).toBeCloseTo(10);
    expect(costUsd("claude-sonnet-5-5", use({ cacheReadTokens: 1_000_000 }))).toBeCloseTo(0.1);
    // Of a million tokens written to the cache, 400,000 went to the one-hour cache: 0.6 x 2.50 + 0.4 x 4.
    expect(costUsd("claude-sonnet-5-5", use({ cacheWriteTokens: 1_000_000, cacheWrite1hTokens: 400_000 }))).toBeCloseTo(3.1);
    expect(costUsd("claude-opus-5-6", use({ inputTokens: 3000, outputTokens: 2000 }))).toBeCloseTo(0.052);
  });

  it("knows a dated ID, and says when it does not know a model", () => {
    expect(priceOf("claude-haiku-4-5-20251001")).toEqual(priceOf("claude-haiku-4-5"));
    expect(costUsd("some-other-model", use({ inputTokens: 10 }))).toBeNull();
  });

  it("charges more for a long prompt where the model does", () => {
    expect(costUsd("claude-haiku-5-5", use({ inputTokens: 100_000 }))).toBeCloseTo(0.01);
    expect(costUsd("claude-haiku-5-5", use({ inputTokens: 200_000 }))).toBeCloseTo(0.1);
  });

  it("shows small amounts with enough decimals to compare them", () => {
    expect([0, 0.0004, 0.0123, 0.5, 12.345].map(usd)).toEqual(["$0.00", "under $0.001", "$0.012", "$0.50", "$12.35"]);
  });
});

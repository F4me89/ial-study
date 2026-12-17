import { describe, expect, it } from "vitest";
import { computeMastery, MASTERY_RULES, recentWeightedAccuracy, type MarkedAttemptEvidence, type TopicEvidence } from "@shared/mastery";
import { convertMath, markdownToPlainText } from "@shared/latexText";
import { dedupKey, frontSimilarity, isNearDuplicate, normaliseCardText } from "../../src/server/services/flashcards";

const NOW = new Date("2026-06-01T12:00:00Z");
const daysAgo = (d: number, h = 0) => new Date(NOW.getTime() - d * 86_400_000 - h * 3_600_000);

function attempt(score: number, d: number, questionId = "q1", examConditions = false): MarkedAttemptEvidence {
  return { score, submittedAt: daysAgo(d), questionId, examConditions };
}

function evidence(attempts: MarkedAttemptEvidence[], extra: Partial<TopicEvidence> = {}): TopicEvidence {
  return { attempts, tutorMessages: 0, recentFlashcardLapses: 0, ...extra };
}

describe("mastery from evidence", () => {
  it("never goes past studied without marked work", () => {
    expect(computeMastery(evidence([]), NOW).state).toBe("not_started");
    expect(computeMastery(evidence([], { tutorMessages: 3 }), NOW).state).toBe("studying");
    expect(computeMastery(evidence([], { lessonOpenedAt: daysAgo(1), lessonCompletedAt: daysAgo(1) }), NOW).state).toBe("studied");
  });

  it("moves to understood on one reasonable answer, not on a weak one", () => {
    expect(computeMastery(evidence([attempt(0.3, 1)]), NOW).state).toBe("studying");
    const r = computeMastery(evidence([attempt(0.6, 1)]), NOW);
    expect(r.state).toBe("understood");
    expect(r.reasons[0]).toContain("60%");
  });

  it("needs several questions at good accuracy for applied", () => {
    const sameQuestion = [attempt(0.8, 3), attempt(0.8, 2), attempt(0.8, 1)];
    expect(computeMastery(evidence(sameQuestion), NOW).state).toBe("understood");
    const varied = [attempt(0.8, 3, "q1"), attempt(0.7, 2, "q2"), attempt(0.8, 1, "q3")];
    const r = computeMastery(evidence(varied), NOW);
    expect(r.state).toBe("applied");
    expect(r.reasons.join(" ")).toContain("exam-conditions attempt");
  });

  it("requires an exam-conditions attempt and practice on two days for mastered", () => {
    const noExam = [1, 2, 3, 4, 5].map((d, i) => attempt(0.9, d, `q${i}`));
    expect(computeMastery(evidence(noExam), NOW).state).toBe("applied");
    const oneDay = [0, 0, 0, 0, 0].map((d, i) => ({ ...attempt(0.9, d, `q${i}`, i === 0), submittedAt: daysAgo(1, i) }));
    expect(computeMastery(evidence(oneDay), NOW).state).toBe("applied");
    const withExam = [1, 2, 3, 4, 5].map((d, i) => attempt(0.9, d, `q${i}`, i === 0));
    expect(computeMastery(evidence(withExam), NOW).state).toBe("mastered");
  });

  it("flags revision after a run of weak answers, a long gap or forgotten flashcards", () => {
    const declining = [attempt(0.9, 10, "q1"), attempt(0.2, 2, "q2"), attempt(0.1, 1, "q3")];
    expect(computeMastery(evidence(declining), NOW).state).toBe("needs_revision");
    const old = [attempt(0.9, MASTERY_RULES.revisionInactiveDays + 5)];
    const r = computeMastery(evidence(old), NOW);
    expect(r.state).toBe("needs_revision");
    expect(r.reasons[0]).toMatch(/No practice for \d+ days/);
    expect(computeMastery(evidence([attempt(0.9, 1)], { recentFlashcardLapses: 3 }), NOW).state).toBe("needs_revision");
  });

  it("weights recent attempts more heavily", () => {
    expect(recentWeightedAccuracy([])).toBeNull();
    const improving = recentWeightedAccuracy([attempt(0.2, 5), attempt(1, 1)])!;
    const declining = recentWeightedAccuracy([attempt(1, 5), attempt(0.2, 1)])!;
    expect(improving).toBeGreaterThan(0.6);
    expect(declining).toBeLessThan(0.6);
    expect(recentWeightedAccuracy([attempt(1.4, 1)])).toBe(1);
  });
});

describe("plain-text maths", () => {
  it("converts common LaTeX to readable text", () => {
    expect(convertMath("\\frac{1}{2}")).toBe("1/2");
    expect(convertMath("x^2 + y_1")).toBe("x² + y₁");
    expect(convertMath("\\sqrt{x+1}")).toBe("√(x+1)");
    expect(convertMath("\\alpha + \\beta \\leq \\pi")).toBe("α + β ≤ π");
    expect(convertMath("\\binom{n}{r}")).toBe("C(n, r)");
    expect(convertMath("P(A \\cap B)")).toBe("P(A ∩ B)");
    expect(convertMath("\\text{Var}(X)")).toBe("Var(X)");
    expect(convertMath("e^{-\\lambda}")).toBe("e^(-λ)");
  });

  it("turns markdown with maths into plain lines", () => {
    expect(markdownToPlainText("**Bold** and $x^2$ then\n\n$$\\frac{a}{b}$$\n\n- item `code`\n# Heading")).toBe(
      "Bold and x² then\n\na/b\n• item code\nHeading",
    );
  });
});

describe("flashcard duplicates", () => {
  it("ignores case, markdown and punctuation", () => {
    expect(normaliseCardText("What is **Var(X)**?")).toBe("what is var x");
    expect(dedupKey("What is **Var(X)**?")).toBe(dedupKey("what is var(x)"));
    expect(dedupKey("What is E(X)?")).not.toBe(dedupKey("What is Var(X)?"));
  });

  it("scores near-duplicate fronts by shared words", () => {
    expect(frontSimilarity("Define the term opportunity cost", "Define opportunity cost term")).toBeCloseTo(0.8);
    expect(frontSimilarity("State Newton's second law", "Define elasticity of demand")).toBe(0);
    expect(frontSimilarity("a b", "A, B")).toBe(1);
  });

  it("treats a card as a near duplicate only when the answer matches too", () => {
    // Two different formulas from one subtopic share almost all of their front.
    const revenue = { front: "Sales, revenue and costs: complete the result $$\\text{Sales revenue} = \\;?$$", back: "$$\\text{Sales revenue} = \\text{price} \\times \\text{quantity sold}$$" };
    const costs = { front: "Sales, revenue and costs: complete the result $$\\text{Total costs} = \\;?$$", back: "$$\\text{Total costs} = \\text{fixed costs} + \\text{variable costs}$$" };
    expect(frontSimilarity(revenue.front, costs.front)).toBeGreaterThanOrEqual(0.85);
    expect(isNearDuplicate(revenue, costs)).toBe(false);
    const reworded = { front: "Explain what is meant by the term opportunity cost here", back: "The next best alternative given up when a choice is made." };
    const original = { front: "Explain what is meant by the term opportunity cost", back: "The next best alternative given up when making a choice." };
    expect(isNearDuplicate(original, reworded)).toBe(true);
  });
});

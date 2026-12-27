import { describe, expect, it } from "vitest";
import { difficultyFromStars, findQuestions, questionAt, type BookletQuestion, type PageLayout } from "@shared/booklet";
import { sampleBooklet } from "../fixtures/booklet.mjs";
import { layoutOf } from "../fixtures/readBooklet";

const covered = (q: BookletQuestion, page: number, x: number, y: number) => q.covers.some((c) => c.page === page && x > c.x0 && x < c.x1 && y > c.y0 && y < c.y1);

describe("reading a booklet", () => {
  it("finds the questions, their stars and the pages they are on", async () => {
    const qs = findQuestions(await layoutOf(await sampleBooklet()));
    expect(qs.map((q) => [q.number, q.stars, q.parts.map((p) => p.page)])).toEqual([
      ["1", "**", [2]],
      ["2", "***+", [2]],
      ["3", "****", [3, 4]],
      ["4", null, [5]],
    ]);
    expect(questionAt(qs, 2, 300)?.number).toBe("1");
    expect(questionAt(qs, 2, 600)?.number).toBe("2");
    expect(questionAt(qs, 4, 700)?.number).toBe("3");
    // Above the first heading still counts as the first question.
    expect(questionAt(qs, 2, 10)?.number).toBe("1");
    expect(questionAt(qs, 1, 10)).toBeNull();
  });

  it("covers answers and worked solutions, and leaves the question readable", async () => {
    const [q1, q2, q3] = findQuestions(await layoutOf(await sampleBooklet()));
    expect(q1!.answers).toHaveLength(1);
    expect(q1!.solutions).toHaveLength(1);
    expect(covered(q1!, 2, 430, 148)).toBe(true);
    expect(covered(q1!, 2, 440, 230)).toBe(true);
    expect(covered(q1!, 2, 100, 108)).toBe(false);
    // Two answers side by side are one row; two pictures stay two pictures, left one first.
    expect(q2!.answers).toHaveLength(1);
    expect(q2!.solutions.map((s) => Math.round(s.x0))).toEqual([250, 380]);
    // The boxed caption belongs to the question.
    expect(covered(q3!, 3, 300, 198)).toBe(false);
    expect(q3!.answers.map((a) => a.page)).toEqual([4]);
    expect(covered(q3!, 4, 420, 138)).toBe(true);
  });

  it("covers answers printed on the same line as an integral", async () => {
    const q = findQuestions(await layoutOf(await sampleBooklet())).at(-1)!;
    expect(q.answers).toHaveLength(2);
    expect(covered(q, 5, 192, 158)).toBe(true);
    expect(covered(q, 5, 192, 218)).toBe(true);
    // The integral itself stays visible.
    expect(covered(q, 5, 140, 158)).toBe(false);
    expect(covered(q, 5, 178, 158)).toBe(false);
  });

  const words = (page: number, lines: [string, number, number][]): PageLayout => ({
    page,
    width: 595,
    height: 842,
    text: [...lines, ["Created by T. Madas", 234, 790] as [string, number, number]].map(([text, x, y]) => ({ text, x, x1: x + text.length * 5, y, size: 12 })),
    boxes: [],
    frames: [],
  });

  it("treats questions printed again at the back as the answers", () => {
    const qs = findQuestions([words(1, [["Question 1", 78, 84], ["y = x", 90, 120], ["Question 2", 78, 400]]), words(2, [["Question 1", 78, 84], ["y = x gives 1", 90, 120], ["Question 2", 78, 400]])]);
    expect(qs.map((q) => q.number)).toEqual(["1", "2"]);
    expect(qs[0]!.answers).toEqual([{ page: 2, x0: 0, y0: 68, x1: 595, y1: 384 }]);
    expect(qs[0]!.parts.map((p) => p.page)).toEqual([1]);
    // The author's name at the foot of the page is never covered.
    expect(qs[1]!.covers).toEqual([{ page: 2, x0: 0, y0: 384, x1: 595, y1: 774 }]);
  });

  it("names a question whose number was left out", () => {
    const qs = findQuestions([words(1, [["Question 28", 78, 84], ["Question", 78, 400]])]);
    expect(qs.map((q) => q.number)).toEqual(["28", "28b"]);
  });

  it("turns stars into the app's 1 to 5 scale", () => {
    expect(["**", "***+", "*****", null].map((s) => difficultyFromStars(s))).toEqual([2, 3, 5, null]);
  });
});

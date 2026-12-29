import { describe, expect, it } from "vitest";
import { pagesForQuestion, planAnswers, questionsOnPage, readyToSubmit, suggestedQuestion, type DocAttempt, type DocQuestion } from "../../src/client/features/workspace/answers";
import type { LocalPage, LocalStroke } from "../../src/client/lib/db";

const question = (n: string, pageStart: number, pageEnd: number) => ({ id: `q${n}`, questionNumber: n, title: `Title ${n}`, marks: 5, pageStart, pageEnd }) as unknown as DocQuestion;
const pdf = (n: number, questionId: string | null = null) => ({ id: `p${n}`, kind: "pdf", fileId: "paper", pdfPage: n, questionId, label: `Page ${n}`, deletedAt: null }) as unknown as LocalPage;
const extra = (id: string, questionId: string) => ({ id, kind: "lined", fileId: null, pdfPage: null, questionId, label: "Extra", deletedAt: null }) as unknown as LocalPage;
const stroke = (pageId: string, createdAt: number, change: Partial<LocalStroke> = {}) => ({ id: `${pageId}-${createdAt}`, pageId, createdAt, deleted: false, stateTs: 0, ...change }) as LocalStroke;
const attempt = (questionId: string, at: number, change: Partial<DocAttempt> = {}) => ({ id: `a-${questionId}-${at}`, questionId, status: "submitted", createdAt: new Date(at).toISOString(), ...change }) as DocAttempt;

// Question 1 is on pages 1 and 2, question 2 starts on page 2, question 3 has page 3 to itself.
const [q1, q2, q3] = [question("1", 1, 2), question("2", 2, 2), question("3", 3, 3)];
const questions = [q1, q2, q3];
const pages = [pdf(1, "q1"), pdf(2, "q1"), extra("x2", "q2"), pdf(3, "q3")];
const plan = (strokes: LocalStroke[], attempts: DocAttempt[] = []) => planAnswers(questions, pages, "paper", attempts, (id) => strokes.filter((s) => s.pageId === id));
const of = (p: ReturnType<typeof plan>, id: string) => p.find((x) => x.q.id === id)!;

describe("pages shared by two questions", () => {
  it("counts a shared page for both, and extra pages for their own question", () => {
    expect(pagesForQuestion(q1, pages, "paper").map((p) => p.id)).toEqual(["p1", "p2"]);
    expect(pagesForQuestion(q2, pages, "paper").map((p) => p.id)).toEqual(["p2", "x2"]);
    expect(questionsOnPage(pages[1], questions, "paper").map((q) => q.id)).toEqual(["q1", "q2"]);
  });

  it("does not hand in a question by itself when its only writing is on a shared page", () => {
    const p = plan([stroke("p1", 10), stroke("p2", 20)]);
    expect(readyToSubmit(of(p, "q1"))).toBe(true);
    expect(of(p, "q1").inked[1].sharedWith.map((q) => q.id)).toEqual(["q2"]);
    expect(of(p, "q2").onlyShared).toBe(true);
    expect(readyToSubmit(of(p, "q2"))).toBe(false);
    // Writing on its own extra page settles it.
    expect(readyToSubmit(of(plan([stroke("p2", 20), stroke("x2", 30)]), "q2"))).toBe(true);
  });
});

describe("answers already handed in", () => {
  it("are offered again only when the writing changed afterwards", () => {
    const strokes = [stroke("p3", 100)];
    expect(of(plan(strokes, [attempt("q3", 200)]), "q3").changed).toBe(false);
    expect(readyToSubmit(of(plan(strokes, [attempt("q3", 200)]), "q3"))).toBe(false);
    expect(readyToSubmit(of(plan([...strokes, stroke("p3", 300)], [attempt("q3", 200)]), "q3"))).toBe(true);
    // Erasing counts as a change too.
    expect(of(plan([...strokes, stroke("p3", 50, { deleted: true, stateTs: 300 })], [attempt("q3", 200)]), "q3").changed).toBe(true);
  });

  it("uses the latest answer to a question", () => {
    expect(of(plan([], [attempt("q3", 200), attempt("q3", 400), attempt("q3", 300)]), "q3").last?.id).toBe("a-q3-400");
  });
});

describe("the question suggested first", () => {
  it("is the one on this page with writing that is not handed in yet", () => {
    const strokes = [stroke("p1", 10), stroke("p2", 20)];
    expect(suggestedQuestion(plan(strokes), [q1, q2])).toBe("q1");
    expect(suggestedQuestion(plan(strokes, [attempt("q1", 100)]), [q1, q2])).toBe("q2");
    expect(suggestedQuestion(plan(strokes), [q3])).toBe("q3");
    expect(suggestedQuestion(plan(strokes), [])).toBe("q1");
  });
});

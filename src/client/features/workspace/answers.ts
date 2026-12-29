import type { LocalPage, LocalStroke } from "../../lib/db";
import type { DocMeta } from "./useInkDocument";

// What the student has written for each question of a document, and what has been handed in.
// No React here, so the rules for shared pages and resubmitting can be tested on their own.

export type DocQuestion = DocMeta["questions"][number];
export type DocAttempt = DocMeta["attempts"][number];

export function questionLabel(q: Pick<DocQuestion, "questionNumber" | "title">) {
  return q.questionNumber ? `Question ${q.questionNumber}` : q.title;
}

/** True when a question is printed, or answered in the answer book, on a page of the paper. */
function covers(q: DocQuestion, pdfPage: number) {
  return q.pageStart != null && pdfPage >= q.pageStart && pdfPage <= (q.pageEnd ?? q.pageStart);
}

/** Pages that hold a question's answer: its PDF pages (by page range) and its own answer pages. */
export function pagesForQuestion(q: DocQuestion, pages: LocalPage[], paperFileId: string | null): LocalPage[] {
  return pages.filter((p) => {
    if (p.deletedAt) return false;
    if (p.kind === "pdf" && paperFileId && p.fileId === paperFileId && p.pdfPage != null && covers(q, p.pdfPage)) return true;
    return p.questionId === q.id;
  });
}

/** The questions whose answers can be on a page: more than one when a printed page is shared. */
export function questionsOnPage(page: LocalPage, questions: DocQuestion[], paperFileId: string | null): DocQuestion[] {
  return questions.filter((q) => pagesForQuestion(q, [page], paperFileId).length > 0);
}

export interface AnswerPage {
  page: LocalPage;
  /** Other questions printed on the same page. */
  sharedWith: DocQuestion[];
}

export interface AnswerPlan {
  q: DocQuestion;
  pages: LocalPage[];
  /** The pages with writing on them. */
  inked: AnswerPage[];
  /** The latest answer handed in for this question, if any. */
  last: DocAttempt | null;
  /** Writing was added, erased or restored since the last answer was handed in. */
  changed: boolean;
  /** All the writing is on pages shared with other questions, so it may belong to one of them. */
  onlyShared: boolean;
}

export function planAnswers(questions: DocQuestion[], pages: LocalPage[], paperFileId: string | null, attempts: DocAttempt[], strokesOf: (pageId: string) => LocalStroke[]): AnswerPlan[] {
  const latest = new Map<string, DocAttempt>();
  for (const a of attempts) {
    const known = latest.get(a.questionId);
    if (!known || Date.parse(a.createdAt) > Date.parse(known.createdAt)) latest.set(a.questionId, a);
  }
  return questions.map((q) => {
    const own = pagesForQuestion(q, pages, paperFileId);
    const inked = own
      .filter((p) => strokesOf(p.id).some((s) => !s.deleted))
      .map((page) => ({ page, sharedWith: page.kind === "pdf" ? questionsOnPage(page, questions, paperFileId).filter((x) => x.id !== q.id) : [] }));
    const last = latest.get(q.id) ?? null;
    const since = last ? Date.parse(last.createdAt) : 0;
    const changed = Boolean(last) && own.some((p) => strokesOf(p.id).some((s) => (!s.deleted && s.createdAt > since) || s.stateTs > since));
    return { q, pages: own, inked, last, changed, onlyShared: inked.length > 0 && inked.every((x) => x.sharedWith.length > 0) };
  });
}

/** Answers to hand in when the paper is finished: new writing that clearly belongs to the question. */
export function readyToSubmit(p: AnswerPlan): boolean {
  if (!p.inked.length) return false;
  if (p.last) return p.changed && !p.onlyShared;
  return !p.onlyShared;
}

/** The question "Submit question" starts with: one on this page with writing not handed in yet, or the first on the page. */
export function suggestedQuestion(plan: AnswerPlan[], onPage: DocQuestion[]): string | null {
  const here = plan.filter((p) => onPage.some((q) => q.id === p.q.id));
  const waiting = (p: AnswerPlan) => p.inked.length > 0 && (!p.last || p.changed);
  return (here.find(waiting) ?? here[0] ?? plan.find(waiting) ?? plan[0])?.q.id ?? null;
}

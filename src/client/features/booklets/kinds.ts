import type { BookletSource } from "@shared/constants";
import { madBookletNamed } from "@shared/madasmaths";

/** How the app speaks about a booklet, by the site it comes from. */
export const BOOKLET_WORDS = {
  madasmaths: {
    kind: "MadAsMaths booklet",
    noun: "booklet",
    pdf: "the PDF",
    site: "madasmaths.com",
    by: "by Dr Trifon Madas",
    inWorkspace: "MadAsMaths booklet by Dr Trifon Madas",
    /** What an answer is marked against. */
    solution: "the booklet's solution",
    showSolution: "Show the solution",
    noSolution: "The booklet has no separate answer or solution for this question.",
    howTo: "Tap a question to write under it. The printed answers are covered. When you finish one, tap Mark beside it: mark it yourself against the booklet's solution, or ask the AI. More stars means harder.",
  },
  topical: {
    kind: "Topical set",
    noun: "set",
    pdf: "the PDFs",
    site: "physicsandmathstutor.com",
    by: "Edexcel past paper questions by topic",
    inWorkspace: "Past paper questions by topic, from Physics & Maths Tutor",
    solution: "the mark scheme",
    showSolution: "Show the mark scheme",
    noSolution: "The mark scheme of this set has no answer for this question.",
    howTo: "Tap a question to write under it. When you finish one, tap Mark beside it: mark it yourself against the mark scheme, or ask the AI.",
  },
} satisfies Record<BookletSource, Record<string, string>>;

export const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The site a booklet question comes from. */
export const sourceOf = (q: { source: string } | undefined): BookletSource => (q?.source === "topical" ? "topical" : "madasmaths");

/** What the API calls the booklet at /booklets/<name>: a MadAsMaths booklet's path on its site, or the name of a set. */
export const bookletFile = (name: string) => madBookletNamed(name)?.file ?? name;

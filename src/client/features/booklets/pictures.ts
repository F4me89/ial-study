import { questionAt, type BookletLayout, type Box } from "@shared/booklet";
import type { LocalPage, LocalStroke } from "../../lib/db";
import type { PDFDocumentProxy } from "../../lib/pdf";
import type { DocumentBundle } from "../../lib/types";
import { geometry } from "../workspace/inkModel";
import { drawPage, IMAGE_WIDTH_PX, stackCanvases, trimBelow } from "../workspace/rasterise";

// Cuts one question out of a booklet: the student's working with the printed answers hidden, the
// printed question on its own, and the booklet's answers and worked solution.

type DocQuestion = DocumentBundle["questions"][number];
export type BookletItem = DocQuestion & { layout: BookletLayout };

/** The booklet as the workspace has it open. */
export interface OpenBooklet {
  questions: BookletItem[];
  /** Printed questions with their bands, for finding which one a point belongs to. */
  bands: { id: string; parts: BookletLayout["parts"] }[];
  /** What to hide on each page of the PDF. */
  covers: Map<number, Box[]>;
}

export function openBooklet(questions: DocQuestion[]): OpenBooklet {
  const items = questions.filter((q): q is BookletItem => Boolean(q.layout));
  const covers = new Map<number, Box[]>();
  for (const q of items) for (const c of q.layout.covers) covers.set(c.page, [...(covers.get(c.page) ?? []), c]);
  return { questions: items, bands: items.map((q) => ({ id: q.id, parts: q.layout.parts })), covers };
}

export interface Paper {
  booklet: OpenBooklet;
  pages: LocalPage[];
  strokes: (pageId: string) => LocalStroke[];
  pdf: (page: LocalPage) => Promise<PDFDocumentProxy | null>;
}

const SOLUTION_WIDTH_PX = 1000;
/** Tall pictures are drawn narrower, so none is larger than the AI reads. */
const MAX_HEIGHT_PX = 1900;

/** Where a page's footer ("Created by T. Madas") starts, as a share of its height. Nothing below it is the question's. */
const FOOTER = 0.915;
const above = (page: LocalPage, bottom: number) => Math.min(bottom, page.height * FOOTER);

const pdfPage = (paper: Paper, n: number) => paper.pages.find((p) => p.kind === "pdf" && p.pdfPage === n && !p.deletedAt);

/** The pages added for a question, in order. */
export const addedPages = (paper: Pick<Paper, "pages">, questionId: string) => paper.pages.filter((p) => p.kind !== "pdf" && p.questionId === questionId && !p.deletedAt);

/** The writing on a printed page that belongs to a question: strokes centred in its band. */
function strokesFor(paper: Paper, q: BookletItem, page: LocalPage) {
  return paper.strokes(page.id).filter((s) => {
    const { minX, minY, maxX, maxY } = geometry(s).bbox;
    return Number.isFinite(minX + maxX) && questionAt(paper.booklet.bands, page.pdfPage ?? 0, (minY + maxY) / 2)?.id === q.id;
  });
}

interface Region {
  page: LocalPage;
  box?: Box;
}

/**
 * Where the student has written for a question: its band on each printed page, stretched to take
 * in writing that runs over the edge, and the pages added for it. With `whole`, full pages.
 */
export function workingRegions(paper: Paper, q: BookletItem, whole = false): Region[] {
  const out: Region[] = [];
  for (const part of q.layout.parts) {
    const page = pdfPage(paper, part.page);
    if (!page) continue;
    const mine = strokesFor(paper, q, page);
    if (whole) {
      if (paper.strokes(page.id).length) out.push({ page });
      continue;
    }
    if (!mine.length) continue;
    const y0 = Math.min(part.top, ...mine.map((s) => geometry(s).bbox.minY - 6));
    const y1 = Math.max(above(page, part.bottom), ...mine.map((s) => geometry(s).bbox.maxY + 6));
    out.push({ page, box: { x0: 0, x1: page.width, y0: Math.max(0, y0), y1: Math.min(page.height, y1) } });
  }
  for (const page of addedPages(paper, q.id)) if (paper.strokes(page.id).length) out.push({ page });
  return out;
}

const hidden = (paper: Paper, page: LocalPage) => (page.kind === "pdf" ? paper.booklet.covers.get(page.pdfPage ?? 0) : undefined);

export async function workingPictures(paper: Paper, q: BookletItem, whole = false): Promise<HTMLCanvasElement[]> {
  const out: HTMLCanvasElement[] = [];
  for (const { page, box } of workingRegions(paper, q, whole)) {
    out.push(trimBelow(await drawPage(page, paper.strokes(page.id), IMAGE_WIDTH_PX, await paper.pdf(page), { covers: hidden(paper, page), box })));
  }
  return out;
}

/** The question as printed, without the student's writing or the answers. */
export async function questionPictures(paper: Paper, q: BookletItem): Promise<HTMLCanvasElement[]> {
  const out: HTMLCanvasElement[] = [];
  for (const part of q.layout.parts) {
    const page = pdfPage(paper, part.page);
    if (!page) continue;
    out.push(trimBelow(await drawPage(page, [], IMAGE_WIDTH_PX, await paper.pdf(page), { covers: hidden(paper, page), box: { x0: 0, x1: page.width, y0: part.top, y1: above(page, part.bottom) } })));
  }
  return out;
}

/** The printed answers in one picture, then each picture of the worked solution, enlarged. */
export async function solutionPictures(paper: Paper, q: BookletItem): Promise<HTMLCanvasElement[]> {
  const cut = async (n: number, box: Box, widthPx: number) => {
    const page = pdfPage(paper, n);
    return page ? drawPage(page, [], widthPx, await paper.pdf(page), { box }) : null;
  };
  const answers: HTMLCanvasElement[] = [];
  for (const a of q.layout.answers) {
    const page = pdfPage(paper, a.page);
    const box = { x0: Math.max(0, a.x0 - 4), y0: Math.max(0, a.y0 - 4), x1: a.x1 + 4, y1: a.y1 + 4 };
    // Drawn at the page's own scale, so rows from one question match in size.
    const c = page && (await cut(a.page, box, Math.round((IMAGE_WIDTH_PX * (box.x1 - box.x0)) / page.width)));
    if (c) answers.push(c);
  }
  const out = answers.length ? [stackCanvases(answers)] : [];
  for (const s of q.layout.solutions) {
    const c = await cut(s.page, s, Math.round(Math.min(SOLUTION_WIDTH_PX, (MAX_HEIGHT_PX * (s.x1 - s.x0)) / (s.y1 - s.y0))));
    if (c) out.push(c);
  }
  return out;
}

export const hasPrintedSolution = (q: BookletItem) => q.layout.answers.length + q.layout.solutions.length > 0;

// Finds the questions in a MadAsMaths booklet, and the printed answers to hide, from what pdf.js
// reports about each page. Everything here is geometry: positions are kept, never the text itself.
//
// Every booklet is laid out the same way. A question starts with "Question 7" at the left margin,
// sometimes with stars for difficulty. The final answers follow the question in thin bordered
// boxes, and below them are the author's handwritten solutions, as small pictures in a thick
// black frame. Some booklets have title pages between sections, and numbering restarts there.

/** A rectangle in page units (PDF points), measured from the top left. */
export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export interface PageBox extends Box {
  /** 1-based page number. */
  page: number;
}

export interface TextRun {
  text: string;
  x: number;
  /** Where the text ends. */
  x1: number;
  /** Baseline, from the top of the page. */
  y: number;
  size: number;
}

export interface PageLayout {
  page: number;
  width: number;
  height: number;
  text: TextRun[];
  /** Thin bordered boxes: the printed final answers. */
  boxes: Box[];
  /** Thick black frames: the pictures of worked solutions. */
  frames: Box[];
}

export interface BookletQuestion {
  number: string;
  /** Difficulty as printed, such as "***+". */
  stars: string | null;
  /** Title of the section it is in, for booklets with sections. */
  section: string | null;
  /** The bands of the pages it is printed on. Usually one, two when it runs over a page. */
  parts: { page: number; top: number; bottom: number }[];
  /** Rows of printed final answers. */
  answers: PageBox[];
  /** The worked solution, one box per picture, in reading order. */
  solutions: PageBox[];
  /** What to paint over so that no answer shows. */
  covers: PageBox[];
}

/** What is stored with a booklet question. */
export interface BookletLayout extends Omit<BookletQuestion, "number"> {
  /** Position in the booklet, from 0. Printed numbers can repeat. */
  order: number;
  /** Pictures of the printed question, with the answers covered, kept once the AI has marked it. */
  questionImages?: string[];
  /** Pictures of the printed answers and the worked solution, kept once the AI has marked it. */
  solutionImages?: string[];
  /** The booklet prints no marks: the total came from the AI. */
  marksEstimated?: boolean;
  /** The PDF the solutions are printed in, when it is not the booklet itself. */
  solutionFileId?: string;
}

/** Changes when the rules below do, so that booklets already on the device are read again. */
export const BOOKLET_READER = "booklet-reader-1";

// ------------------------------------------------------------------ reading a page

type Matrix = readonly number[];

interface OperatorList {
  fnArray: ArrayLike<number>;
  argsArray: ArrayLike<unknown>;
}

export interface PageSource {
  page: number;
  width: number;
  height: number;
  /** The page's viewport transform at scale 1: it puts the origin at the top left. */
  transform: Matrix;
  operators: OperatorList;
  /** pdf.js operator numbers by name. */
  ops: Readonly<Record<string, number>>;
  text: readonly unknown[];
}

const multiply = (m: Matrix, n: Matrix): number[] => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

function placed(m: Matrix, b: ArrayLike<number>): Box {
  const xs = [m[0] * b[0] + m[2] * b[1] + m[4], m[0] * b[2] + m[2] * b[3] + m[4]];
  const ys = [m[1] * b[0] + m[3] * b[1] + m[5], m[1] * b[2] + m[3] * b[3] + m[5]];
  return { x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) };
}

const width = (b: Box) => b.x1 - b.x0;
const height = (b: Box) => b.y1 - b.y0;
const near = (a: number, b: number, by = 1.2) => Math.abs(a - b) <= by;
const union = (list: Box[]): Box => ({
  x0: Math.min(...list.map((b) => b.x0)),
  y0: Math.min(...list.map((b) => b.y0)),
  x1: Math.max(...list.map((b) => b.x1)),
  y1: Math.max(...list.map((b) => b.y1)),
});

/** Four lines drawn one after another (left, right, top, bottom) that close into a box. */
function answerBoxes(lines: Box[]): Box[] {
  const upright = (b: Box) => width(b) < 1 && height(b) > 4;
  const level = (b: Box) => height(b) < 1 && width(b) > 2;
  const out: Box[] = [];
  for (let i = 0; i + 3 < lines.length; i++) {
    const [l, r, t, b] = lines.slice(i, i + 4);
    if (!upright(l) || !upright(r) || !level(t) || !level(b)) continue;
    if (!near(l.y0, r.y0) || !near(l.y1, r.y1) || !near(t.y0, l.y0) || !near(b.y1, l.y1)) continue;
    if (![t, b].every((x) => near(x.x0, l.x0) && near(x.x1, r.x1))) continue;
    out.push(union([l, r, t, b]));
    i += 3;
  }
  return out;
}

/** Small black rectangles that touch each other and together make a thick frame. */
function thickFrames(fills: Box[]): Box[] {
  const bars = fills.filter((b) => Math.min(width(b), height(b)) >= 1.5 && Math.min(width(b), height(b)) <= 4.5);
  const groups: Box[][] = [];
  for (const b of bars) {
    const touching = groups.filter((g) => g.some((o) => b.x0 <= o.x1 + 0.5 && o.x0 <= b.x1 + 0.5 && b.y0 <= o.y1 + 0.5 && o.y0 <= b.y1 + 0.5));
    const joined = [b, ...touching.flat()];
    for (const g of touching) groups.splice(groups.indexOf(g), 1);
    groups.push(joined);
  }
  return groups.flatMap((g) => {
    const all = union(g);
    if (g.length < 6 || width(all) < 24 || height(all) < 14) return [];
    const tall = (b: Box) => height(b) >= height(all) * 0.5;
    const wide = (b: Box) => width(b) >= width(all) * 0.5;
    const closed =
      g.some((b) => tall(b) && near(b.x0, all.x0, 3.5)) &&
      g.some((b) => tall(b) && near(b.x1, all.x1, 3.5)) &&
      g.some((b) => wide(b) && near(b.y0, all.y0, 3.5)) &&
      g.some((b) => wide(b) && near(b.y1, all.y1, 3.5));
    return closed ? [all] : [];
  });
}

/** Reads the parts of a page that matter here: its text, its answer boxes and its framed pictures. */
export function readPage(src: PageSource): PageLayout {
  const { ops } = src;
  const lines: Box[] = [];
  const fills: Box[] = [];
  let at: Matrix = src.transform;
  const saved: Matrix[] = [];
  const { fnArray, argsArray } = src.operators;
  for (let i = 0; i < fnArray.length; i++) {
    const fn = fnArray[i];
    if (fn === ops.save) saved.push(at);
    else if (fn === ops.restore) at = saved.pop() ?? at;
    else if (fn === ops.transform) at = multiply(at, argsArray[i] as Matrix);
    else if (fn === ops.constructPath) {
      const [paint, , bounds] = argsArray[i] as [number, unknown, ArrayLike<number> | null];
      if (!bounds) continue;
      if (paint === ops.stroke) lines.push(placed(at, bounds));
      else if (paint === ops.fill || paint === ops.eoFill) fills.push(placed(at, bounds));
    }
  }

  const text: TextRun[] = [];
  for (const item of src.text as { str?: string; transform?: number[]; width?: number }[]) {
    const s = item.str?.trim();
    if (!s || !item.transform) continue;
    const m = multiply(src.transform, item.transform);
    text.push({ text: s, x: m[4], x1: m[4] + (item.width ?? 0), y: m[5], size: Math.hypot(m[2], m[3]) });
  }
  return { page: src.page, width: src.width, height: src.height, text, boxes: answerBoxes(lines), frames: thickFrames(fills) };
}

// ------------------------------------------------------------------ finding the questions

const HEADING = /^Question\s*(\d+)?/;
/** "7." on its own at the left margin: one booklet numbers its questions this way. */
const ITEM = /^(\d{1,3})\.$/;
const RUNNING_TITLE = /^Created by T\. ?Madas$/i;
/** Section titles are 28 points or more; the largest type in a question is about 23. */
const TITLE_SIZE = 25;
/** From a heading's baseline up to where its band starts. A numbered item can start with a tall fraction. */
const HEADING_RISE = 16;
const ITEM_RISE = 26;
const MARGIN = 3;

interface Heading {
  top: number;
  number: string | null;
  stars: string | null;
}

function headings(p: PageLayout, style: RegExp): Heading[] {
  return p.text
    .filter((t) => t.x < p.width * 0.25 && style.test(t.text))
    .map((t) => {
      const line = p.text.filter((o) => near(o.y, t.y, 3)).sort((a, b) => a.x - b.x);
      const words = line.map((o) => o.text).join(" ");
      return { top: t.y - (style === ITEM ? ITEM_RISE : HEADING_RISE), number: style.exec(style === ITEM ? t.text : words)?.[1] ?? null, stars: /\(\s*(\*+\+?)\s*\)/.exec(words)?.[1] ?? null };
    })
    .sort((a, b) => a.top - b.top);
}

const bodyText = (p: PageLayout) => p.text.filter((t) => !RUNNING_TITLE.test(t.text));

/** The words of a title page, such as "MACLAURIN EXPANSIONS 6 BASIC QUESTIONS". Null for other pages. */
function sectionTitle(p: PageLayout): string | null {
  const words = bodyText(p);
  if (!words.some((t) => t.size >= TITLE_SIZE && /[A-Za-z]{3,}/.test(t.text))) return null;
  const text = words.map((t) => t.text).join(" ").replace(/\s+/g, " ").trim();
  // Titles are in capitals. A capital start with the rest small reads better in a list.
  return text === text.toUpperCase() ? text.charAt(0) + text.slice(1).toLowerCase() : text;
}

const overlapsY = (a: Box, b: Box, by = 0) => a.y0 < b.y1 + by && b.y0 < a.y1 + by;
const overlapsX = (a: Box, b: Box, by = 0) => a.x0 < b.x1 + by && b.x0 < a.x1 + by;
const grown = (b: Box, by: number): Box => ({ x0: b.x0 - by, y0: b.y0 - by, x1: b.x1 + by, y1: b.y1 + by });
const holds = (b: Box, t: TextRun) => t.x >= b.x0 - 1 && t.x <= b.x1 && t.y >= b.y0 && t.y <= b.y1 + 1;

/**
 * A box that belongs to the question rather than an answer after it: "figure 1" beside a diagram,
 * "not drawn to scale", or a hint boxed at the end of a sentence. Answers come last, so these
 * always have more of the question below them.
 */
function isNote(box: Box, own: TextRun[], boxes: Box[]): boolean {
  const within = (t: TextRun) => boxes.some((b) => holds(grown(b, 1), t));
  if (!own.some((t) => t.y > box.y1 + 4 && /[a-z]{3,}/i.test(t.text) && !/overleaf/i.test(t.text) && !within(t))) return false;
  const said = own.filter((t) => holds(grown(box, 1), t)).map((t) => t.text).join(" ");
  const caption = /^\W*[a-z]{3,}\W*\d*\W*$/i.test(said);
  const remark = /[a-z]{2,}\s+[a-z]{2,}/i.test(said) && !/[=\d]/.test(said);
  const endsSentence = own.some((t) => t.y > box.y0 && t.y < box.y1 + 2 && !within(t) && /[a-z]{2,}\s+[a-z]{2,}/i.test(t.text) && Math.abs(box.x0 - t.x1) < 14);
  return caption || remark || endsSentence;
}

/** Joins boxes that sit side by side into rows. */
function rows(list: Box[]): Box[] {
  const out: Box[] = [];
  for (const b of [...list].sort((a, c) => a.y0 - c.y0 || a.x0 - c.x0)) {
    const row = out.find((r) => overlapsY(r, b, -2));
    if (row) Object.assign(row, union([row, b]));
    else out.push({ ...b });
  }
  return out;
}

/** Merges neighbouring covers, as long as no line of the question ends up underneath. */
function mergeCovers(list: Box[], keepClear: TextRun[]): Box[] {
  const out = list.map((b) => ({ ...b }));
  for (let again = true; again; ) {
    again = false;
    search: for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const [a, b] = [out[i], out[j]];
        const touching = overlapsX(a, b, 14) && overlapsY(a, b, 24);
        if (!touching) continue;
        const both = union([a, b]);
        if (keepClear.some((t) => holds(both, t) && !holds(a, t) && !holds(b, t))) continue;
        out[i] = both;
        out.splice(j, 1);
        again = true;
        break search;
      }
    }
  }
  return out;
}

/** Works out the questions of a booklet, in order. */
export function findQuestions(pages: PageLayout[]): BookletQuestion[] {
  const out: BookletQuestion[] = [];
  const style = pages.some((p) => headings(p, HEADING).length) ? HEADING : ITEM;
  let section: string | null = null;
  let titles = 0;
  let last: BookletQuestion | null = null;

  for (const p of pages) {
    const heads = headings(p, style);
    if (!heads.length) {
      const title = sectionTitle(p);
      if (title) {
        // The first title page names the booklet itself.
        if (titles++ > 0) section = title;
        last = null;
        continue;
      }
    }
    const bands: { top: number; bottom: number; question: BookletQuestion }[] = [];
    const firstTop = heads.length ? heads[0].top : p.height;
    // Anything above the first heading carries on from the page before.
    const carried =
      bodyText(p).some((t) => t.y < firstTop) || p.boxes.some((b) => b.y1 < firstTop) || p.frames.some((b) => b.y1 < firstTop);
    if (carried && last) bands.push({ top: 0, bottom: firstTop, question: last });

    heads.forEach((h, i) => {
      const before: BookletQuestion | null = last && last.section === section ? last : null;
      const question: BookletQuestion = {
        // One booklet has a heading with its number left out: it becomes 28b after 28.
        number: h.number ?? (before ? `${before.number}b` : "1"),
        stars: h.stars,
        section,
        parts: [],
        answers: [],
        solutions: [],
        covers: [],
      };
      out.push(question);
      last = question;
      bands.push({ top: h.top, bottom: i + 1 < heads.length ? heads[i + 1].top : p.height, question });
    });

    for (const { top, bottom, question } of bands) {
      const inBand = (b: Box) => (b.y0 + b.y1) / 2 >= top && (b.y0 + b.y1) / 2 < bottom;
      const frames = p.frames.filter(inBand);
      const own = p.text.filter((t) => t.y >= top && t.y < bottom && !RUNNING_TITLE.test(t.text));
      const boxes = p.boxes.filter((b) => inBand(b) && !frames.some((f) => overlapsX(f, b) && overlapsY(f, b)) && !isNote(b, own, p.boxes));
      const answers = rows(boxes);
      const clear = own.filter((t) => /[A-Za-z0-9]/.test(t.text) && ![...boxes, ...frames].some((b) => holds(grown(b, 1), t)));
      question.parts.push({ page: p.page, top, bottom });
      question.answers.push(...answers.map((b) => ({ page: p.page, ...b })));
      question.solutions.push(...rows(frames).flatMap((r) => frames.filter((f) => overlapsY(r, f, -2)).sort((a, b) => a.x0 - b.x0)).filter((f, i, all) => all.indexOf(f) === i).map((b) => ({ page: p.page, ...b })));
      question.covers.push(...mergeCovers([...answers.map((b) => grown(b, MARGIN)), ...frames.map((b) => grown(b, MARGIN))], clear).map((b) => ({ page: p.page, ...b })));
    }
  }
  for (const q of out) if (q.answers.length && !q.solutions.length) coverBelow(q, pages);
  for (const p of pages) coverIntegrals(p, out);
  return answersAtTheBack(out, pages);
}

/** Where the writing on a page ends: above the running title at the foot. */
const footOf = (p: PageLayout, below: number) => Math.min(p.height, ...p.text.filter((t) => RUNNING_TITLE.test(t.text) && t.y > below).map((t) => t.y - 16));

/**
 * Two booklets print no answers beside their questions: the questions are printed again from
 * number 1, this time with the answers. That second half becomes the first half's answers.
 */
function answersAtTheBack(questions: BookletQuestion[], pages: PageLayout[]): BookletQuestion[] {
  if (questions.some((q) => q.answers.length || q.solutions.length)) return questions;
  const again = questions.findIndex((q, i) => i > 0 && q.number === "1");
  if (again < 1) return questions;
  const [asked, answered] = [questions.slice(0, again), questions.slice(again)];
  if (!answered.every((a) => asked.some((q) => q.number === a.number))) return questions;
  // A title above the first answer is not part of the last question.
  const start = answered[0].parts[0].page;
  asked.at(-1)!.parts = asked.at(-1)!.parts.filter((x) => x.page < start);
  for (const a of answered) {
    const q = asked.find((x) => x.number === a.number)!;
    for (const part of a.parts) {
      const p = pages.find((x) => x.page === part.page)!;
      const box = { page: part.page, x0: 0, y0: part.top, x1: p.width, y1: Math.min(part.bottom, footOf(p, part.top + 60)) };
      q.answers.push(box);
      q.covers.push({ ...box });
    }
  }
  return asked;
}

/**
 * Lists of integrals print each answer on the same line, after "dx =". This hides what follows the
 * equals sign, which can be several lines tall when there are other forms of the answer.
 */
function coverIntegrals(p: PageLayout, questions: BookletQuestion[]) {
  const items = p.text.filter((t) => t.x < p.width * 0.25 && ITEM.test(t.text)).sort((a, b) => a.y - b.y);
  items.forEach((item, i) => {
    const line = p.text.filter((t) => t.x > item.x1 && near(t.y, item.y, 3)).sort((a, b) => a.x - b.x);
    const at = line.findIndex((t) => t.text.startsWith("="));
    if (at < 1) return;
    const equals = line[at];
    const before = line.slice(0, at).map((t) => t.text).join("").replace(/\s/g, "");
    const integral = p.text.some((t) => t.size > 24 && t.x > item.x1 && t.x < equals.x && t.y > item.y && t.y < item.y + t.size / 2);
    if (!integral || !/d[a-zθφ]$/i.test(before)) return;
    // From half way to the item before, down to half way to the one after.
    const from = i > 0 ? (items[i - 1].y + item.y) / 2 : item.y - 50;
    const to = i + 1 < items.length ? (item.y + items[i + 1].y) / 2 : item.y + 60;
    const answer = p.text.filter((t) => t.x >= equals.x && t.y > from && t.y < to && !RUNNING_TITLE.test(t.text));
    const top = Math.min(...answer.map((t) => t.y - Math.min(t.size, 14)));
    const bottom = Math.max(...answer.map((t) => t.y + 5));
    // "use x = 2 sin θ" after the answer is a hint, so it stays visible.
    const hint = line.slice(at).find((t) => /^,?\s*(use|using)\b/i.test(t.text));
    const right = Math.max(p.width - item.x, ...answer.map((t) => t.x1 + 4));
    const question = questions.findLast((q) => q.parts.some((x) => x.page === p.page && x.top <= item.y && item.y < x.bottom));
    if (!question) return;
    question.answers.push({ page: p.page, x0: item.x - 2, y0: Math.min(top, item.y - 24), x1: right, y1: Math.max(bottom, item.y + 18) });
    question.covers.push({ page: p.page, x0: equals.x + 8, y0: top, x1: hint ? hint.x - 3 : right, y1: bottom });
  });
}

/**
 * A few worked solutions are pictures with no frame, which can't be seen without decoding every
 * picture. They sit under the answers, so when no framed solution was found, the space from the
 * answers to the end of the question is covered as well.
 */
function coverBelow(q: BookletQuestion, pages: PageLayout[]) {
  const last = q.answers.at(-1)!;
  const p = pages.find((x) => x.page === last.page)!;
  const part = q.parts.find((x) => x.page === last.page)!;
  const text = p.text.filter((t) => t.y >= part.top && t.y < part.bottom && !RUNNING_TITLE.test(t.text));
  if (text.some((t) => t.y > last.y1 + 3 && /[A-Za-z0-9]/.test(t.text))) return;
  const bottom = Math.min(part.bottom, footOf(p, last.y1));
  const left = Math.min(...text.map((t) => t.x));
  if (bottom - last.y1 < 20) return;
  q.covers.push({ page: last.page, x0: left, y0: last.y1 + MARGIN, x1: p.width - left, y1: bottom });
}

/** The question whose band holds this height on a page. Space above the first heading belongs to it. */
export function questionAt<T extends { parts: { page: number; top: number; bottom: number }[] }>(questions: T[], page: number, y: number): T | null {
  let best: T | null = null;
  let bestTop = -Infinity;
  let first: T | null = null;
  let firstTop = Infinity;
  for (const q of questions) {
    for (const part of q.parts) {
      if (part.page !== page) continue;
      if (part.top <= y && part.top > bestTop) [best, bestTop] = [q, part.top];
      if (part.top < firstTop) [first, firstTop] = [q, part.top];
    }
  }
  return best ?? first;
}

/** Stars as a whole number from 1 to 5, for the app's difficulty scale. */
export function difficultyFromStars(stars: string | null): number | null {
  if (!stars) return null;
  const n = stars.replace("+", "").length;
  return Math.max(1, Math.min(5, n));
}

// Draws stand-ins for the PDFs of a set of questions by topic, from the positions in the app's index.
// Real ones may not be shared, so these say only which question or answer is where. Each has the page
// count, the page size and the file size of the real one.
import { readFileSync } from "node:fs";
import { PDFDocument, StandardFonts } from "pdf-lib";

const index = JSON.parse(readFileSync(new URL("../../src/shared/topical/topical.json", import.meta.url), "utf8"));

/** The site every set comes from. */
export const TOPICAL_BASE = index.base;

export const topicalSet = (name) => index.sets.find((s) => s.name === name);

/** A set that is known to have a mark scheme of its own. */
export function pairedSet(name) {
  const set = topicalSet(name);
  if (!set.scheme) throw new Error(`${name} is one PDF.`);
  return set;
}

const made = new Map();

/** The stand-in for an address on the site, or null when the index has no such PDF. */
export function topicalStandIn(url) {
  const path = url.slice(TOPICAL_BASE.length);
  const set = index.sets.find((s) => s.paper.path === path || s.scheme?.path === path);
  if (!set) return Promise.resolve(null);
  if (!made.has(path)) made.set(path, drawTopical(set, set.paper.path === path ? "paper" : "scheme"));
  return made.get(path);
}

/** A set without a scheme gets its answers in the paper. `edition` makes a copy with other contents, as when the site replaces its file. */
export async function drawTopical(set, which, edition = "") {
  const { pages, width, height, bytes } = set[which];
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const sheets = Array.from({ length: pages }, () => pdf.addPage([width, height]));
  const text = (page, s, x, y) => sheets[page - 1].drawText(s, { x, y: height - y, size: 11, font });
  sheets.forEach((_, i) => text(i + 1, `Stand-in for the ${which} of ${set.name}, page ${i + 1} ${edition}`, 50, 20));
  for (const q of set.questions) {
    if (which === "paper") {
      q.at.forEach(([page, top], i) => text(page, i ? `Question ${q.n} goes on here.` : `${q.n}   This is question ${q.n}.`, 50, top + 14));
      const [page, , bottom] = q.at.at(-1);
      text(page, `(Total for question ${q.n} = ${q.marks} marks)`, width - 240, bottom - 6);
    }
    if (which === "scheme" || !set.scheme) for (const [page, top] of q.answer) text(page, `${q.n}   This is the answer to question ${q.n}.`, q.x[0] + 4, top + 12);
  }
  const drawn = Buffer.from(await pdf.save());
  if (edition) return drawn;
  if (drawn.length > bytes) throw new Error(`The stand-in for ${set.name} is larger than the real file.`);
  // Line breaks after the end of a PDF change nothing but its size.
  return Buffer.concat([drawn, Buffer.alloc(bytes - drawn.length, "\n")]);
}

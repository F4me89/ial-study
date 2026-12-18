// Generated stand-ins for Pearson's PDFs, so the end-to-end tests never depend on Pearson's website.
// Each has the page count the built-in catalogue expects, with its file name and page number printed
// on every page.
import { readFileSync } from "node:fs";
import { PDFDocument, StandardFonts } from "pdf-lib";

const catalogue = JSON.parse(readFileSync(new URL("../../src/shared/pearson/catalogue.json", import.meta.url), "utf8"));

/** The site every catalogue document comes from. */
export const PEARSON_BASE = catalogue.base;

const key = (url) => decodeURI(new URL(url).pathname);
const docs = new Map();
for (const s of catalogue.sittings) for (const d of [s.qp, s.ms, s.er]) if (d) docs.set(key(catalogue.base + d.path), d);
const made = new Map();

/** The stand-in PDF for a Pearson URL, or null when the catalogue has no such document. */
export function standInFor(url) {
  const doc = docs.get(key(url));
  if (!doc) return Promise.resolve(null);
  if (!made.has(doc.file)) made.set(doc.file, make(doc));
  return made.get(doc.file);
}

async function make(doc) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  for (let i = 1; i <= doc.pages; i++) {
    const page = pdf.addPage([595, 842]);
    page.drawText(`Stand-in for ${doc.file}, page ${i}`, { x: 60, y: 760, size: 14, font });
  }
  return pdf.save();
}

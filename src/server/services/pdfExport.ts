import { PDFDocument, degrees, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { getStroke } from "perfect-freehand";
import { desc, eq, inArray } from "drizzle-orm";
import type { Db } from "../db/client";
import { attempts, markings } from "../db/schema";
import { decodePoints, freehandOptions, hasRealPressure, outlineToSvgPath, toFreehandInput } from "@shared/ink";
import { markdownToPlainText } from "@shared/latexText";
import type { Box } from "@shared/booklet";
import { badRequest } from "../lib/http";
import { getDocumentBundle } from "./documents";
import type { FileStorage } from "./storage";

// Builds a PDF of a workspace document: the original paper pages (copied unchanged), answer
// pages, and the handwriting drawn on top as vector shapes. Optional AI feedback pages are
// appended and labelled as AI-generated.

// The font for typed text (DejaVu Sans, which covers mathematical symbols). The server reads
// it from disk and the iPad-only version fetches it, so each sets its own loader.
let fontLoader: (() => Promise<Uint8Array>) | null = null;
let fontBytes: Promise<Uint8Array> | null = null;

export function setPdfFontLoader(load: () => Promise<Uint8Array>) {
  fontLoader = load;
  fontBytes = null;
}

function loadFont(): Promise<Uint8Array> {
  if (!fontLoader) throw new Error("No font loader is set for PDF export.");
  fontBytes ??= fontLoader();
  return fontBytes;
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return rgb(parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255);
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const para of text.split("\n")) {
    if (!para.trim()) {
      lines.push("");
      continue;
    }
    let line = "";
    for (const word of para.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (safeWidth(font, candidate, size) <= maxWidth) line = candidate;
      else {
        if (line) lines.push(line);
        line = word;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

/** Width with characters the font cannot draw replaced, so measuring never throws. */
function safeWidth(font: PDFFont, text: string, size: number) {
  try {
    return font.widthOfTextAtSize(text, size);
  } catch {
    return text.length * size * 0.55;
  }
}

function drawLines(page: PDFPage, font: PDFFont, lines: string[], x: number, y: number, size: number, color = rgb(0.1, 0.1, 0.12)) {
  let cy = y;
  for (const l of lines) {
    if (cy < 40) break;
    try {
      page.drawText(l, { x, y: cy, size, font, color });
    } catch {
      page.drawText(l.replace(/[^\x20-\x7E]/g, "?"), { x, y: cy, size, font, color });
    }
    cy -= size * 1.35;
  }
  return cy;
}

function drawRuling(page: PDFPage, kind: string, top: number) {
  const { width, height } = page.getSize();
  const light = rgb(0.78, 0.82, 0.9);
  if (kind === "lined") {
    for (let y = height - top; y > 30; y -= 24) page.drawLine({ start: { x: 36, y }, end: { x: width - 36, y }, thickness: 0.4, color: light });
  } else if (kind === "grid") {
    for (let y = height - top; y > 30; y -= 14.17) page.drawLine({ start: { x: 28, y }, end: { x: width - 28, y }, thickness: 0.3, color: light });
    for (let x = 28; x < width - 28; x += 14.17) page.drawLine({ start: { x, y: 30 }, end: { x, y: height - top }, thickness: 0.3, color: light });
  }
}

interface ExportStroke {
  tool: "pen" | "highlighter";
  color: string;
  width: number;
  points: string;
}

/** Draws strokes in page coordinates (origin top-left of the displayed page). */
function drawStrokes(page: PDFPage, strokes: ExportStroke[], originX: number, originTop: number) {
  for (const s of strokes) {
    const pts = decodePoints(s.points);
    if (pts.length < 3) continue;
    const outline = getStroke(toFreehandInput(pts), freehandOptions(s.width, s.tool, !hasRealPressure(pts)));
    const d = outlineToSvgPath(outline);
    if (!d) continue;
    page.drawSvgPath(d, { x: originX, y: originTop, color: hexToRgb(s.color), opacity: s.tool === "highlighter" ? 0.35 : 1, borderWidth: 0 });
  }
}

export async function exportDocumentPdf(db: Db, storage: FileStorage, documentId: string, opts: { includeFeedback?: boolean } = {}): Promise<{ bytes: Uint8Array; filename: string }> {
  const bundle = getDocumentBundle(db, documentId);
  const out = await PDFDocument.create();
  out.registerFontkit(fontkit);
  const font = await out.embedFont(await loadFont(), { subset: true });
  out.setTitle(bundle.document.title);
  out.setCreator("IAL Study");

  const sources = new Map<string, PDFDocument>();
  const source = async (fileId: string) => {
    if (!sources.has(fileId)) {
      const f = await storage.read(fileId);
      if (!f) throw new Error("A PDF used by this document is missing from storage.");
      sources.set(fileId, await PDFDocument.load(f.data, { ignoreEncryption: true }));
    }
    return sources.get(fileId)!;
  };
  const strokesByPage = new Map<string, ExportStroke[]>();
  for (const s of bundle.strokes) strokesByPage.set(s.pageId, [...(strokesByPage.get(s.pageId) ?? []), s]);
  const qById = new Map(bundle.questions.map((q) => [q.id, q]));

  // A booklet can have hundreds of pages, so only the ones written on are included. Printed answers stay hidden.
  const booklet = bundle.document.kind === "booklet";
  const covers = new Map<number, Box[]>();
  if (booklet) for (const q of bundle.questions) for (const c of q.layout?.covers ?? []) covers.set(c.page, [...(covers.get(c.page) ?? []), c]);
  const pages = booklet ? bundle.pages.filter((p) => strokesByPage.has(p.id)) : bundle.pages;
  if (booklet && !pages.length) throw badRequest("There is no writing in this booklet yet.");
  const cover = (page: PDFPage, n: number, x: number, top: number) => {
    for (const c of covers.get(n) ?? []) page.drawRectangle({ x: x + c.x0, y: top - c.y1, width: c.x1 - c.x0, height: c.y1 - c.y0, color: rgb(1, 1, 1) });
  };

  for (const p of pages) {
    const strokes = strokesByPage.get(p.id) ?? [];
    if (p.kind === "pdf" && p.fileId && p.pdfPage) {
      const src = await source(p.fileId);
      const srcPage = src.getPage(p.pdfPage - 1);
      const rotation = ((srcPage.getRotation().angle % 360) + 360) % 360;
      if (rotation === 0) {
        const [copied] = await out.copyPages(src, [p.pdfPage - 1]);
        out.addPage(copied);
        const crop = copied.getCropBox();
        cover(copied, p.pdfPage, crop.x, crop.y + crop.height);
        drawStrokes(copied, strokes, crop.x, crop.y + crop.height);
      } else {
        // Rotated source page: draw it upright on a new page so ink coordinates line up.
        const embedded = await out.embedPage(srcPage);
        const page = out.addPage([p.width, p.height]);
        const W = embedded.width;
        const H = embedded.height;
        const place = rotation === 90 ? { x: 0, y: W } : rotation === 180 ? { x: W, y: H } : { x: H, y: 0 };
        page.drawPage(embedded, { ...place, rotate: degrees(-rotation) });
        cover(page, p.pdfPage, 0, p.height);
        drawStrokes(page, strokes, 0, p.height);
      }
      continue;
    }
    const page = out.addPage([p.width, p.height]);
    let top = 40;
    if (p.kind === "question" && p.questionId) {
      const q = qById.get(p.questionId);
      if (q) {
        const header = `${q.questionNumber ? `Question ${q.questionNumber}` : q.title} (${q.marks} marks)${q.source === "ai_generated" ? " · AI-generated practice question" : q.source === "user" ? " · your question" : ""}`;
        const y = drawLines(page, font, wrapText(header, font, 10, p.width - 72), 36, p.height - 36, 10, rgb(0.35, 0.38, 0.45));
        const body = q.contentMd ? markdownToPlainText(q.contentMd) : "";
        const endY = drawLines(page, font, wrapText(body, font, 11, p.width - 72), 36, y - 6, 11);
        top = p.height - endY + 12;
      }
    } else if (p.label) {
      drawLines(page, font, [p.label], 36, p.height - 28, 9, rgb(0.45, 0.48, 0.55));
      top = 44;
    }
    drawRuling(page, p.kind, top);
    drawStrokes(page, strokes, 0, p.height);
  }

  if (opts.includeFeedback) {
    const docAttempts = db.select().from(attempts).where(eq(attempts.documentId, documentId)).all();
    const ids = docAttempts.map((a) => a.id);
    const marks = ids.length ? db.select().from(markings).where(inArray(markings.attemptId, ids)).orderBy(desc(markings.createdAt)).all() : [];
    const latest = new Map<string, (typeof marks)[number]>();
    for (const m of marks) if (!latest.has(m.attemptId)) latest.set(m.attemptId, m);
    if (latest.size) {
      const lines: string[] = ["AI-generated feedback (not official Pearson marking)", ""];
      for (const a of docAttempts) {
        const m = latest.get(a.id);
        const q = qById.get(a.questionId);
        if (!m || !q) continue;
        const fb = m.feedback as { howToImprove?: string[]; whatWasIncorrect?: string[]; uncertainty?: string };
        lines.push(`${q.questionNumber ? `Question ${q.questionNumber}` : q.title}: ${m.marksAwarded}/${m.marksAvailable} (${m.resultLabel.replace(/_/g, " ")}, confidence ${m.confidence}, marked by ${m.model}, basis: ${m.markSchemeBasis.replace(/_/g, " ")})`);
        for (const w of fb.whatWasIncorrect ?? []) lines.push(`  • ${markdownToPlainText(w)}`);
        for (const h of fb.howToImprove ?? []) lines.push(`  → ${markdownToPlainText(h)}`);
        if (fb.uncertainty) lines.push(`  Uncertainty: ${markdownToPlainText(fb.uncertainty)}`);
        lines.push("");
      }
      let page = out.addPage([595.28, 841.89]);
      let wrapped = lines.flatMap((l) => wrapText(l, font, 10, 595.28 - 72));
      while (wrapped.length) {
        const perPage = Math.floor((841.89 - 80) / 13.5);
        drawLines(page, font, wrapped.slice(0, perPage), 36, 841.89 - 40, 10);
        wrapped = wrapped.slice(perPage);
        if (wrapped.length) page = out.addPage([595.28, 841.89]);
      }
    }
  }

  const bytes = await out.save();
  const safe = bundle.document.title.replace(/[^A-Za-z0-9 _-]+/g, "").trim().slice(0, 80) || "document";
  return { bytes, filename: `${safe}.pdf` };
}

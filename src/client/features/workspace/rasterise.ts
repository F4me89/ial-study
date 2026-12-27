import type { LocalPage, LocalStroke } from "../../lib/db";
import { pageToCanvas, type PDFDocumentProxy } from "../../lib/pdf";
import type { Box } from "@shared/booklet";
import { BACKGROUND_STROKE, backgroundPath, geometry } from "./inkModel";

// Turns a workspace page into an image: for marking, for the tutor and for checking.

interface DrawOptions {
  /** Printed answers to hide: white paper under the handwriting, in page units. */
  covers?: readonly Box[];
  /** The part of the page to draw, in page units. The whole page when left out. */
  box?: Box;
}

/**
 * Draws a page with its handwriting into a canvas: the PDF page (for paper pages), the ruling
 * (for answer pages) and every visible stroke. Question pages are drawn as white paper with the
 * writing only; the question text reaches the marker from the question record itself.
 */
export async function drawPage(page: LocalPage, strokes: LocalStroke[], widthPx: number, pdf: PDFDocumentProxy | null, { covers = [], box }: DrawOptions = {}): Promise<HTMLCanvasElement> {
  const { x0, y0, x1, y1 } = box ?? { x0: 0, y0: 0, x1: page.width, y1: page.height };
  const s = widthPx / (x1 - x0);
  const w = Math.round(widthPx);
  const h = Math.max(1, Math.round((y1 - y0) * s));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser could not create an image of the page.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  if (page.kind === "pdf" && pdf && page.pdfPage) {
    const bg = await pageToCanvas(await pdf.getPage(page.pdfPage), w, box);
    ctx.drawImage(bg, 0, 0, w, h);
    bg.width = 0;
    bg.height = 0;
  }
  ctx.setTransform(s, 0, 0, s, -x0 * s, -y0 * s);
  ctx.fillStyle = "#ffffff";
  for (const c of covers) ctx.fillRect(c.x0, c.y0, c.x1 - c.x0, c.y1 - c.y0);
  const ruling = backgroundPath(page.kind, page.width, page.height);
  if (ruling) {
    const style = page.kind === "grid" ? BACKGROUND_STROKE.grid : BACKGROUND_STROKE.lined;
    ctx.strokeStyle = style.color;
    ctx.lineWidth = style.width;
    ctx.stroke(new Path2D(ruling));
  }
  for (const stroke of strokes) {
    if (stroke.deleted) continue;
    const g = geometry(stroke);
    if (!g.path) continue;
    ctx.globalAlpha = stroke.tool === "highlighter" ? 0.35 : 1;
    ctx.globalCompositeOperation = stroke.tool === "highlighter" ? "multiply" : "source-over";
    ctx.fillStyle = stroke.color;
    ctx.fill(new Path2D(g.path));
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  return canvas;
}

/** Cuts off the empty paper at the bottom of a picture, leaving a small margin. */
export function trimBelow(canvas: HTMLCanvasElement, margin = 24): HTMLCanvasElement {
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const { width, height } = canvas;
  const px = ctx.getImageData(0, 0, width, height).data;
  let last = height - 1;
  // Light greys are the paper's ruling or a booklet's watermark, not writing.
  const inked = (row: number) => {
    for (let i = row * width * 4, end = i + width * 4; i < end; i += 4) {
      const low = Math.min(px[i]!, px[i + 1]!, px[i + 2]!);
      if (low < 150 || Math.max(px[i]!, px[i + 1]!, px[i + 2]!) - low > 40) return true;
    }
    return false;
  };
  while (last > 0 && !inked(last)) last--;
  const keep = Math.min(height, last + margin);
  if (keep >= height) return canvas;
  const out = document.createElement("canvas");
  out.width = width;
  out.height = Math.max(keep, 1);
  out.getContext("2d")?.drawImage(canvas, 0, 0);
  canvas.width = 0;
  canvas.height = 0;
  return out;
}

/** Puts pictures of the same width under each other. */
export function stackCanvases(parts: HTMLCanvasElement[], gap = 16): HTMLCanvasElement {
  if (parts.length === 1) return parts[0]!;
  const out = document.createElement("canvas");
  out.width = Math.max(...parts.map((p) => p.width));
  out.height = parts.reduce((h, p) => h + p.height + gap, -gap);
  const ctx = out.getContext("2d");
  if (!ctx) throw new Error("This browser could not create an image of the page.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, out.width, out.height);
  let y = 0;
  for (const p of parts) {
    ctx.drawImage(p, 0, y);
    y += p.height + gap;
    p.width = 0;
    p.height = 0;
  }
  return out;
}

export function canvasToJpeg(canvas: HTMLCanvasElement, quality = 0.85): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const done = (blob: Blob | null) => {
      canvas.width = 0;
      canvas.height = 0;
      if (blob) resolve(blob);
      else reject(new Error("The page image could not be created. The device may be low on memory: close other apps and try again."));
    };
    if (canvas.toBlob) canvas.toBlob(done, "image/jpeg", quality);
    else {
      fetch(canvas.toDataURL("image/jpeg", quality))
        .then((r) => r.blob())
        .then(done, reject);
    }
  });
}

/** Image width for marking and the tutor: enough for handwriting, within the model's image limits. */
export const IMAGE_WIDTH_PX = 1100;

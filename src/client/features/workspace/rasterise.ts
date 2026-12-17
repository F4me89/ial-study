import type { LocalPage, LocalStroke } from "../../lib/db";
import { pageToCanvas, type PDFDocumentProxy } from "../../lib/pdf";
import { BACKGROUND_STROKE, backgroundPath, geometry } from "./inkModel";

// Turns a workspace page into an image: for marking, for the tutor and for checking.

/**
 * Draws a page with its handwriting into a canvas: the PDF page (for paper pages), the ruling
 * (for answer pages) and every visible stroke. Question pages are drawn as white paper with the
 * writing only; the question text reaches the marker from the question record itself.
 */
export async function drawPage(page: LocalPage, strokes: LocalStroke[], widthPx: number, pdf: PDFDocumentProxy | null): Promise<HTMLCanvasElement> {
  const w = Math.round(widthPx);
  const h = Math.round((widthPx * page.height) / page.width);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser could not create an image of the page.");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  if (page.kind === "pdf" && pdf && page.pdfPage) {
    const bg = await pageToCanvas(await pdf.getPage(page.pdfPage), w);
    ctx.drawImage(bg, 0, 0, w, h);
    bg.width = 0;
    bg.height = 0;
  }
  const s = w / page.width;
  ctx.setTransform(s, 0, 0, s, 0, 0);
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

// Loading and rendering PDFs with pdf.js. Files come from the local cache when present, so a
// paper opened once can be used offline.
import * as pdfjs from "pdfjs-dist";
import type { PDFDocumentProxy, PDFPageProxy, RenderTask } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { ApiError } from "./api";
import { getCachedFile, putCachedFile } from "./db";
import { LOCAL } from "./mode";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export type { PDFDocumentProxy, PDFPageProxy };

/** Fetches a stored file, preferring the device cache. */
export async function fileBytes(fileId: string): Promise<ArrayBuffer> {
  const cached = LOCAL ? null : await getCachedFile(fileId);
  if (cached) return cached;
  let res: Response;
  try {
    res = await fetch(`/api/files/${fileId}`, { credentials: "same-origin" });
  } catch {
    throw new ApiError(0, "This file is not on this device yet and the server cannot be reached.", "network");
  }
  if (!res.ok) {
    let message = res.status === 404 ? "The file was not found." : `The file could not be loaded (${res.status}).`;
    let code: string | undefined;
    try {
      // The server explains failed downloads from Pearson in the reply.
      const body = (await res.json()) as { error?: string; code?: string };
      if (body.error) message = body.error;
      code = body.code;
    } catch {
      // not JSON
    }
    throw new ApiError(res.status, message, code);
  }
  const data = await res.arrayBuffer();
  // The iPad-only version already keeps every file on the device, so it needs no second copy.
  if (!LOCAL) void putCachedFile(fileId, data, res.headers.get("content-type") ?? "application/pdf");
  return data;
}

const MAX_OPEN = 6;
const open = new Map<string, Promise<PDFDocumentProxy>>();

/** Opens a PDF by file id. Recently used documents stay open; older ones are closed. */
export function loadPdf(fileId: string): Promise<PDFDocumentProxy> {
  const existing = open.get(fileId);
  if (existing) {
    open.delete(fileId);
    open.set(fileId, existing);
    return existing;
  }
  const p = fileBytes(fileId).then(
    (buf) =>
      pdfjs.getDocument({
        // pdf.js transfers the buffer to its worker, so it gets a copy and the cache keeps the original.
        data: new Uint8Array(buf.slice(0)),
        standardFontDataUrl: `${import.meta.env.BASE_URL}pdfjs/standard_fonts/`,
        wasmUrl: `${import.meta.env.BASE_URL}pdfjs/wasm/`,
        cMapUrl: `${import.meta.env.BASE_URL}pdfjs/cmaps/`,
        cMapPacked: true,
      }).promise,
  );
  p.catch(() => open.delete(fileId));
  open.set(fileId, p);
  while (open.size > MAX_OPEN) {
    const [oldest, doc] = open.entries().next().value as [string, Promise<PDFDocumentProxy>];
    open.delete(oldest);
    void doc.then((d) => d.loadingTask.destroy()).catch(() => undefined);
  }
  return p;
}

/** Largest canvas area to allocate. iPad Safari refuses canvases much above 16 megapixels. */
const MAX_CANVAS_PIXELS = 12_000_000;

export function outputScale(cssWidth: number, cssHeight: number): number {
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  const area = cssWidth * cssHeight * dpr * dpr;
  return area > MAX_CANVAS_PIXELS ? dpr * Math.sqrt(MAX_CANVAS_PIXELS / area) : dpr;
}

/**
 * Renders a page into a canvas at the given CSS width. Returns a cancel function; a newer render
 * of the same canvas should cancel the older one first.
 */
export function renderPage(page: PDFPageProxy, canvas: HTMLCanvasElement, cssWidth: number): { promise: Promise<void>; cancel: () => void } {
  const base = page.getViewport({ scale: 1 });
  const cssScale = cssWidth / base.width;
  const cssHeight = base.height * cssScale;
  const ratio = outputScale(cssWidth, cssHeight);
  const viewport = page.getViewport({ scale: cssScale * ratio });
  // Draw into an offscreen canvas first, so the visible page never flashes blank while re-rendering.
  const off = document.createElement("canvas");
  off.width = Math.floor(viewport.width);
  off.height = Math.floor(viewport.height);
  let task: RenderTask | null = page.render({ canvas: off, viewport });
  const promise = task.promise.then(() => {
    task = null;
    canvas.width = off.width;
    canvas.height = off.height;
    canvas.getContext("2d")?.drawImage(off, 0, 0);
    off.width = 0;
    off.height = 0;
  });
  return {
    promise,
    cancel: () => {
      task?.cancel();
      off.width = 0;
      off.height = 0;
    },
  };
}

/** Renders a PDF page to a JPEG blob, for sending handwriting to marking. */
export async function pageToCanvas(page: PDFPageProxy, widthPx: number): Promise<HTMLCanvasElement> {
  const base = page.getViewport({ scale: 1 });
  const viewport = page.getViewport({ scale: widthPx / base.width });
  const canvas = document.createElement("canvas");
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  await page.render({ canvas, viewport }).promise;
  return canvas;
}

export function isCancel(err: unknown): boolean {
  return err instanceof Error && (err.name === "RenderingCancelledException" || /cancel/i.test(err.message));
}

import { eq } from "drizzle-orm";
import { PDFDocument } from "pdf-lib";
import type { Db } from "../db/client";
import { files } from "../db/schema";
import { sha256 } from "../lib/ids";
import { badRequest } from "../lib/http";

// Content-addressed file storage. A file's id is the SHA-256 of its bytes, so uploading the
// same PDF twice stores it once, and cached copies never go stale. The bytes live in a backend:
// the local disk for the server, IndexedDB for the iPad-only version.

export const MAX_UPLOAD_BYTES = 60 * 1024 * 1024;
const ALLOWED_MIME = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp"]);

export interface BlobBackend {
  /** Stores the bytes and returns the path recorded in the files table. */
  write(id: string, mime: string, data: Uint8Array): Promise<string>;
  read(storagePath: string): Promise<Uint8Array | null>;
}

export class FileStorage {
  constructor(
    private db: Db,
    private backend: BlobBackend,
  ) {}

  async save(data: Buffer, originalName: string, mime: string) {
    if (!ALLOWED_MIME.has(mime)) throw badRequest(`Unsupported file type ${mime}. Upload a PDF or an image.`);
    if (data.length > MAX_UPLOAD_BYTES) throw badRequest("File is larger than 60 MB.");
    if (mime === "application/pdf" && Buffer.from(data.subarray(0, 5)).toString("latin1") !== "%PDF-") throw badRequest("The file is not a valid PDF.");
    const id = sha256(data);
    const existing = this.db.select().from(files).where(eq(files.id, id)).get();
    if (existing) return existing;
    const storagePath = await this.backend.write(id, mime, data);
    let pageCount: number | null = null;
    if (mime === "application/pdf") pageCount = await pdfPageCount(data);
    const row = { id, mime, size: data.length, originalName: originalName.slice(0, 200), storagePath, pageCount };
    this.db.insert(files).values(row).onConflictDoNothing().run();
    return this.db.select().from(files).where(eq(files.id, id)).get()!;
  }

  get(id: string) {
    return this.db.select().from(files).where(eq(files.id, id)).get();
  }

  async read(id: string): Promise<{ data: Buffer; mime: string; name: string } | null> {
    const row = this.get(id);
    if (!row) return null;
    const data = await this.backend.read(row.storagePath);
    if (!data) return null;
    return { data: Buffer.isBuffer(data) ? data : Buffer.from(data.buffer, data.byteOffset, data.byteLength), mime: row.mime, name: row.originalName };
  }
}

export async function pdfPageCount(data: Buffer): Promise<number | null> {
  try {
    const doc = await PDFDocument.load(data, { ignoreEncryption: true, updateMetadata: false });
    return doc.getPageCount();
  } catch {
    return null;
  }
}

export interface PdfPageInfo {
  /** 1-based page number. */
  page: number;
  /** Displayed size in PDF points, after the page's rotation is applied. */
  width: number;
  height: number;
  rotation: number;
}

/** Page sizes as displayed, so ink coordinates match what pdf.js renders. */
export async function pdfPageInfo(data: Buffer): Promise<PdfPageInfo[]> {
  const doc = await PDFDocument.load(data, { ignoreEncryption: true, updateMetadata: false });
  return doc.getPages().map((p, i) => {
    // pdf.js displays the crop box, so sizes come from it rather than the media box.
    const { width, height } = p.getCropBox();
    const rotation = ((p.getRotation().angle % 360) + 360) % 360;
    const swap = rotation === 90 || rotation === 270;
    return { page: i + 1, width: swap ? height : width, height: swap ? width : height, rotation };
  });
}

/**
 * Copies pages [from, to] (1-based, inclusive) into a new PDF. Returns null when the source
 * cannot be processed (for example some encrypted PDFs), so callers can fall back.
 */
export async function extractPdfPages(data: Buffer, from: number, to: number): Promise<Buffer | null> {
  try {
    const src = await PDFDocument.load(data, { ignoreEncryption: true, updateMetadata: false });
    const count = src.getPageCount();
    const start = Math.max(1, Math.min(from, count));
    const end = Math.max(start, Math.min(to, count));
    const out = await PDFDocument.create();
    const pages = await out.copyPages(
      src,
      Array.from({ length: end - start + 1 }, (_, i) => start - 1 + i),
    );
    pages.forEach((p) => out.addPage(p));
    return Buffer.from(await out.save());
  } catch {
    return null;
  }
}

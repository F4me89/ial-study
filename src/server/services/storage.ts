import { eq } from "drizzle-orm";
import { PDFDocument } from "pdf-lib";
import type { Db } from "../db/client";
import { files, resources } from "../db/schema";
import { sha256 } from "../lib/ids";
import { badRequest, HttpError, notFound } from "../lib/http";
import { PMT_HOST } from "@shared/topical/sets";

// Content-addressed file storage. A file's id is the SHA-256 of its bytes, so uploading the
// same PDF twice stores it once, and cached copies never go stale. The bytes live in a backend:
// the local disk for the server, IndexedDB for the iPad-only version.

export const MAX_UPLOAD_BYTES = 80 * 1024 * 1024;
const TOO_LARGE = `File is larger than ${MAX_UPLOAD_BYTES / 1024 / 1024} MB.`;
const ALLOWED_MIME = new Set(["application/pdf", "image/png", "image/jpeg", "image/webp"]);

export interface BlobBackend {
  /** Stores the bytes and returns the path recorded in the files table. */
  write(id: string, mime: string, data: Uint8Array): Promise<string>;
  read(storagePath: string): Promise<Uint8Array | null>;
  /** Deletes the bytes. Missing ones are ignored. */
  remove(storagePath: string): Promise<void>;
}

/** Downloads a file's bytes. Swapped out in tests. */
export type Fetcher = (url: string) => Promise<{ ok: boolean; status: number; contentType: string; data: Uint8Array }>;

/** A download that failed before the site's reply could be read. */
export class FetchFailure extends Error {
  constructor(
    message: string,
    /** In a browser: whether the site answered at all. null when unknown. */
    public reachable: boolean | null,
  ) {
    super(message);
  }
}

const inBrowser = typeof window !== "undefined";

async function get(url: string) {
  // No cache option here: "no-store" and "no-cache" add headers that make Pearson leave out the
  // permission a browser needs before it lets the app read the reply.
  const res = await fetch(url, inBrowser ? { redirect: "follow", credentials: "omit" } : { redirect: "follow" });
  const data = new Uint8Array(await res.arrayBuffer());
  return { ok: res.ok, status: res.status, contentType: res.headers.get("content-type") ?? "", data };
}

export const defaultFetcher: Fetcher = async (url) => {
  try {
    return await get(url);
  } catch (err) {
    throw new FetchFailure(err instanceof Error ? err.message : String(err), await answers(url));
  }
};

const isMad = (url: string) => new URL(url).hostname === "madasmaths.com";
const isPmt = (url: string) => new URL(url).hostname === PMT_HOST;

/** The address of a Pearson paper or MadAsMaths booklet on the student's own relay (see relay/). */
export function viaRelay(relay: string, url: string): string {
  return relay + (isMad(url) ? "/madasmaths" : "") + new URL(url).pathname;
}

/**
 * Downloads through the student's relay when one is saved. Safari adds a Priority header that makes
 * Pearson's replies unreadable to the app, so on an iPad the direct request usually fails. Physics &
 * Maths Tutor lets an app read its files, so those come straight from the site.
 */
export function relayFetcher(relay: () => string | null): Fetcher {
  return async (url) => {
    const base = relay();
    if (!base || isPmt(url)) return defaultFetcher(url);
    let first: Awaited<ReturnType<Fetcher>> | null = null;
    let problem = "";
    try {
      first = await get(viaRelay(base, url));
      if (first.ok) return first;
    } catch (err) {
      problem = err instanceof Error ? err.message : String(err);
    }
    // The relay may be down or out of its daily allowance: the direct request can still work.
    try {
      return await get(url);
    } catch {
      if (first) return first;
      throw new RelayFailure(problem);
    }
  };
}

/**
 * Whether a site answers at all. A browser lets a page send an opaque request even when it may
 * not read the reply, so this tells a blocked connection apart from a reply the browser refused.
 */
async function answers(url: string): Promise<boolean | null> {
  if (!inBrowser) return null;
  try {
    await fetch(url, { method: "HEAD", mode: "no-cors", credentials: "omit" });
    return true;
  } catch {
    return false;
  }
}

/** Neither the student's relay nor the site itself could be read. */
export class RelayFailure extends Error {}

const UPLOAD_HINT = "You can open it on Pearson's website, save it to Files, then choose Upload the PDF here.";
const MAD_HINT = "You can open it on madasmaths.com, save it to Files, then choose Upload the PDF here.";
const PMT_HINT = "You can open it on physicsandmathstutor.com, save it to Files, then choose Upload the PDFs here.";

/** Explains a download whose reply could not be read. */
function unreadable(url: string, name: string, err: unknown): string {
  const detail = err instanceof Error && err.message ? ` (${err.message})` : "";
  const reachable = err instanceof FetchFailure ? err.reachable : null;
  if (isMad(url)) {
    if (err instanceof RelayFailure) return `Your relay did not answer, so ${name} could not be downloaded${detail}. Check the internet connection, then check the relay in Settings under Pearson papers. ${MAD_HINT}`;
    if (reachable === false) return `This device could not reach madasmaths.com to download ${name}${detail}. Check the internet connection. ${MAD_HINT}`;
    if (reachable === true) return `madasmaths.com does not let an app read its files, so ${name} needs your relay. Set it up in Settings under Pearson papers. ${MAD_HINT}`;
    return `Could not download ${name} from madasmaths.com${detail}. Check the internet connection and try again. ${MAD_HINT}`;
  }
  if (isPmt(url)) {
    if (reachable === false) return `This device could not reach physicsandmathstutor.com to download ${name}${detail}. Check the internet connection. A school-managed iPad, a content blocker or a VPN can also block it. ${PMT_HINT}`;
    return `Could not download ${name} from physicsandmathstutor.com${detail}. Check the internet connection and try again. ${PMT_HINT}`;
  }
  const message =
    err instanceof RelayFailure
      ? `Your Pearson relay did not answer, so ${name} could not be downloaded${detail}. Check the internet connection, then check the relay in Settings under Pearson papers.`
      : reachable === false
        ? `This device could not reach Pearson's website to download ${name}${detail}. Check the internet connection. A school-managed iPad, a content blocker, a VPN or iCloud Private Relay can also block qualifications.pearson.com.`
        : reachable === true
          ? `Pearson's website answered, but Safari did not let the app read ${name}${detail}. To make papers load by themselves, set up the free relay in Settings under Pearson papers.`
          : `Could not download ${name} from Pearson${detail}. Check the internet connection and try again.`;
  return `${message} ${UPLOAD_HINT}`;
}

/** Explains a reply that is not the PDF. */
function notThePdf(url: string, name: string, res: { ok: boolean; status: number; data: Uint8Array }): string {
  const why = res.ok ? "the reply was not a PDF" : `status ${res.status}`;
  if (isPmt(url)) return `physicsandmathstutor.com did not return ${name} (${why}). The file may have moved. ${PMT_HINT}`;
  if (!isMad(url)) return `Pearson did not return ${name} (${why}). Pearson may have moved or restricted it. ${UPLOAD_HINT}`;
  const said = String.fromCharCode(...res.data.subarray(0, 60));
  if (said.startsWith("This relay only fetches Pearson"))
    return `Your relay is an older version that only fetches Pearson papers. Update it in Cloudflare from the relay folder on GitHub, then try again. ${MAD_HINT}`;
  return `madasmaths.com did not return ${name} (${why}). The file may have moved. ${MAD_HINT}`;
}

const startsAsPdf = (data: Uint8Array) => data.length > 4 && String.fromCharCode(...data.subarray(0, 5)) === "%PDF-";

const asBuffer = (data: Uint8Array) => (Buffer.isBuffer(data) ? data : Buffer.from(data.buffer, data.byteOffset, data.byteLength));

export class FileStorage {
  /** Downloads in progress, so two pages asking for the same paper share one download. */
  private inflight = new Map<string, Promise<Uint8Array>>();

  constructor(
    private db: Db,
    private backend: BlobBackend,
    /** How official documents are downloaded. Tests replace it. */
    public fetcher: Fetcher = defaultFetcher,
  ) {}

  async save(data: Buffer, originalName: string, mime: string) {
    if (!ALLOWED_MIME.has(mime)) throw badRequest(`Unsupported file type ${mime}. Upload a PDF or an image.`);
    if (data.length > MAX_UPLOAD_BYTES) throw badRequest(TOO_LARGE);
    if (mime === "application/pdf" && Buffer.from(data.subarray(0, 5)).toString("latin1") !== "%PDF-") throw badRequest("The file is not a valid PDF.");
    const id = sha256(data);
    const existing = this.db.select().from(files).where(eq(files.id, id)).get();
    // The same file as a Pearson document that has not been downloaded yet: keep these bytes for it.
    if (existing && !existing.storagePath) {
      const storagePath = await this.backend.write(id, existing.mime, data);
      this.db.update(files).set({ storagePath, size: data.length }).where(eq(files.id, id)).run();
      return this.get(id)!;
    }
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
    let data = row.storagePath ? await this.backend.read(row.storagePath) : null;
    if (!data && row.sourceUrl) data = await this.download(row.id);
    if (!data) return null;
    return { data: asBuffer(data), mime: row.mime, name: row.originalName };
  }

  /**
   * Keeps a PDF the student saved from the web as the bytes of a document the app has an address for,
   * for when the app cannot download it itself. The page count must match, so a wrong file is refused.
   */
  async attach(id: string, data: Buffer) {
    const row = this.get(id);
    if (!row) throw notFound("File");
    if (Buffer.from(data.subarray(0, 5)).toString("latin1") !== "%PDF-") throw badRequest("The file is not a valid PDF.");
    if (data.length > MAX_UPLOAD_BYTES) throw badRequest(TOO_LARGE);
    const pages = await pdfPageCount(data);
    if (row.pageCount && pages !== row.pageCount)
      throw badRequest(`That PDF has ${pages} pages, but ${row.originalName} has ${row.pageCount}. Check that you chose ${row.originalName}.`);
    const storagePath = await this.backend.write(id, row.mime, data);
    this.db.update(files).set({ storagePath, size: data.length }).where(eq(files.id, id)).run();
    if (sha256(data) !== id) this.noteChange(id, row.sourceUrl, "This copy differs from the one the question index was made from. Check that the question pages line up.");
    return { id, stored: true };
  }

  /**
   * The file is not the copy its questions were found in. A MadAsMaths booklet is read again when it
   * opens. For a paper the student is told that the page numbers may be off. A set of questions by
   * topic needs nothing here: its page compares the size with the one in the app's index.
   */
  private noteChange(id: string, sourceUrl: string | null, note: string) {
    if (sourceUrl && isPmt(sourceUrl)) return;
    const patch = sourceUrl && isMad(sourceUrl) ? { indexingStatus: "none" as const } : { notes: note };
    this.db.update(resources).set(patch).where(eq(resources.fileId, id)).run();
  }

  /** True when the bytes are stored on this device (or server), so the file opens without a download. */
  async isStored(id: string): Promise<boolean> {
    const row = this.get(id);
    if (!row?.storagePath) return false;
    return (await this.backend.read(row.storagePath)) !== null;
  }

  /**
   * Downloads a file from its public address and keeps the bytes, so it opens offline from then
   * on. Throws a readable error when the site does not return the PDF.
   */
  download(id: string): Promise<Uint8Array> {
    const running = this.inflight.get(id);
    if (running) return running;
    const job = this.fetchAndStore(id).finally(() => this.inflight.delete(id));
    this.inflight.set(id, job);
    return job;
  }

  private async fetchPdf(url: string, name: string): Promise<Uint8Array> {
    let res: Awaited<ReturnType<Fetcher>>;
    try {
      res = await this.fetcher(url);
    } catch (err) {
      throw new HttpError(502, unreadable(url, name, err), "download_failed");
    }
    if (!res.ok || !startsAsPdf(res.data)) throw new HttpError(502, notThePdf(url, name, res), "download_failed");
    return res.data;
  }

  private async fetchAndStore(id: string): Promise<Uint8Array> {
    const row = this.get(id);
    if (!row?.sourceUrl) throw notFound("File");
    const data = await this.fetchPdf(row.sourceUrl, row.originalName);
    const storagePath = await this.backend.write(id, row.mime, data);
    const changed = sha256(asBuffer(data)) !== id;
    this.db.update(files).set({ storagePath, size: data.length }).where(eq(files.id, id)).run();
    if (changed) this.noteChange(id, row.sourceUrl, "Pearson has updated this document since the question index was made. Check that the question pages line up.");
    return data;
  }

  /** Downloads a PDF the app has only an address for, and keeps it as a file that can be fetched again. */
  async saveFrom(url: string, name: string) {
    return this.keep(await this.fetchPdf(url, name), url, name);
  }

  /** Keeps a PDF that belongs to a public address: downloaded from there, or the student's saved copy. */
  async keep(data: Uint8Array, url: string, name: string) {
    if (!startsAsPdf(data)) throw badRequest("The file is not a valid PDF.");
    if (data.length > MAX_UPLOAD_BYTES) throw badRequest(TOO_LARGE);
    const id = sha256(asBuffer(data));
    const existing = this.get(id);
    const mime = existing?.mime ?? "application/pdf";
    const storagePath = await this.backend.write(id, mime, data);
    if (existing) this.db.update(files).set({ storagePath, size: data.length, sourceUrl: existing.sourceUrl ?? url }).where(eq(files.id, id)).run();
    else this.db.insert(files).values({ id, mime, size: data.length, originalName: name.slice(0, 200), storagePath, sourceUrl: url }).run();
    return this.get(id)!;
  }

  /** Frees the space a downloaded file takes. It downloads again when it is next opened. */
  async forget(id: string) {
    const row = this.get(id);
    if (!row) throw notFound("File");
    if (!row.sourceUrl) throw badRequest("This file is your own upload, so the app cannot fetch it again. It stays on the device.");
    if (row.storagePath) await this.backend.remove(row.storagePath);
    this.db.update(files).set({ storagePath: "" }).where(eq(files.id, id)).run();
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

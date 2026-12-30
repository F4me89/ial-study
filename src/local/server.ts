import { z } from "zod";
import { count, eq, isNotNull, like } from "drizzle-orm";
import type { AppConfig } from "../server/config";
import type { AppContext } from "../server/app";
import { AiService, type ClaudeClient } from "../server/ai/service";
import { FileStorage, relayFetcher, viaRelay, type BlobBackend } from "../server/services/storage";
import { setPdfFontLoader } from "../server/services/pdfExport";
import { recomputeAll } from "../server/services/progress";
import { pruneSyncOps } from "../server/services/ink";
import { catalogueNeedsSeeding, seedPearsonCatalogue } from "../server/services/catalogue";
import { cardsNeedSeeding, seedBuiltInCards } from "../server/services/builtInCards";
import type { BuiltInCards } from "@shared/cards/parse";
import { DEFAULT_STRONG_MODEL } from "@shared/constants";
import type { Catalogue } from "@shared/pearson/types";
import { attempts, workspaceDocuments, files as filesTable } from "../server/db/schema";
import { badRequest, body } from "../server/lib/http";
import { registerCurriculumRoutes } from "../server/routes/curriculum";
import { registerStudyRoutes } from "../server/routes/study";
import { registerQuestionRoutes } from "../server/routes/questions";
import { registerWorkspaceRoutes } from "../server/routes/workspace";
import { registerBookletRoutes } from "../server/routes/booklets";
import { registerFlashcardRoutes } from "../server/routes/flashcards";
import { registerSystemRoutes } from "../server/routes/system";
import { exportBytes, openLocalDb } from "./db";
import { LocalApp } from "./router";
import { readBackup, writeBackup } from "./backup";

// The iPad-only version's "server": the same routes and services as the real server, running in
// the page. The database and files live in the browser's storage on this device.

export interface Persistence {
  loadDb(): Promise<Uint8Array | null>;
  saveDb(bytes: Uint8Array): Promise<void>;
  backend: BlobBackend;
  allBlobs(): Promise<{ id: string; mime: string; data: ArrayBuffer }[]>;
  replaceAll(db: Uint8Array, blobs: { id: string; mime: string; data: Uint8Array }[]): Promise<void>;
}

/** Device settings kept outside the database, so backups never contain the API key. */
export interface KeyValue {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

const AI_KEY = "ial.local.ai";
const RELAY_KEY = "ial.local.relay";
const BACKUP_KEY = "ial.local.lastBackup";
export const DEFAULT_MODEL = "claude-sonnet-5-5";

interface AiPrefs {
  apiKey: string | null;
  model: string;
  markingModel: string | null;
  tutorModel: string | null;
  strongModel: string;
  refusalFallback: "off" | "default";
}

function readPrefs(kv: KeyValue): AiPrefs {
  try {
    const v = JSON.parse(kv.getItem(AI_KEY) ?? "{}") as Partial<AiPrefs>;
    return { apiKey: v.apiKey ?? null, model: v.model || DEFAULT_MODEL, markingModel: v.markingModel || null, tutorModel: v.tutorModel || null, strongModel: v.strongModel || DEFAULT_STRONG_MODEL, refusalFallback: v.refusalFallback === "default" ? "default" : "off" };
  } catch {
    return { apiKey: null, model: DEFAULT_MODEL, markingModel: null, tutorModel: null, strongModel: DEFAULT_STRONG_MODEL, refusalFallback: "off" };
  }
}

/** Reduces what the student pasted to the relay's address, for example https://ial-relay.name.workers.dev. */
function relayOrigin(text: string): string {
  let url: URL;
  try {
    url = new URL(/^[a-z]+:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    throw badRequest("That is not a web address. It looks like https://ial-relay.your-name.workers.dev.");
  }
  if (url.protocol !== "https:" || !url.hostname.includes(".")) throw badRequest("The address must start with https:// and look like https://ial-relay.your-name.workers.dev.");
  if (url.hostname === "dash.cloudflare.com") throw badRequest("That is the Cloudflare dashboard. Paste the relay's own address, which ends in workers.dev.");
  if (url.hostname.endsWith("pearson.com")) throw badRequest("That is Pearson's website. Paste your relay's address, which ends in workers.dev.");
  return url.origin;
}

export interface LocalServer {
  app: LocalApp;
  ctx: AppContext;
  handle(request: Request): Promise<Response>;
  /** Saves the database now if anything changed. */
  save(): Promise<void>;
  exportBackup(): Promise<{ blob: Blob; name: string; createdAt: string }>;
  /** Records that the backup made at this time was saved somewhere. */
  markBackedUp(createdAt: string): void;
  /** Checks a backup file and replaces everything on this device with it. */
  restoreBackup(bytes: Uint8Array): Promise<void>;
  close(): void;
}

export interface StartOptions {
  persistence: Persistence;
  kv: KeyValue;
  wasmUrl?: string;
  fontLoader?: () => Promise<Uint8Array>;
  /** Milliseconds between checks for unsaved changes. 0 turns the timer off (tests). */
  autosaveMs?: number;
  /** Tests pass a fake Claude client. */
  aiClient?: ClaudeClient | null;
  /** The Pearson catalogue to seed. Loaded on demand when left out; false skips it and the built-in flashcards (tests). */
  catalogue?: Catalogue | false;
  /** Told what a slow first start is doing, so the page can say so. */
  onStatus?: (message: string) => void;
}

export async function startLocalServer(opts: StartOptions): Promise<LocalServer> {
  const { persistence, kv } = opts;
  const { db, sqlite } = await openLocalDb(await persistence.loadDb(), opts.wasmUrl);
  if (opts.catalogue !== false && catalogueNeedsSeeding(db)) {
    opts.onStatus?.("Adding the Pearson past papers, mark schemes and questions. This happens once and takes a few seconds.");
    // The catalogue is large, so it is only loaded when it changed since the last start.
    const cat = opts.catalogue ?? ((await import("@shared/pearson/catalogue.json")).default as unknown as Catalogue);
    // Seeding blocks the page, so let it show the message first.
    if (opts.onStatus) await new Promise((r) => setTimeout(r, 50));
    seedPearsonCatalogue(db, cat);
  }
  if (opts.catalogue !== false && cardsNeedSeeding(db)) {
    opts.onStatus?.("Adding the flashcards. This happens once and takes a few seconds.");
    const cards = (await import("@shared/cards/cards.json")).default as unknown as BuiltInCards;
    if (opts.onStatus) await new Promise((r) => setTimeout(r, 50));
    seedBuiltInCards(db, cards);
  }
  const prefs = readPrefs(kv);
  const config: AppConfig = {
    port: 0,
    host: "",
    dataDir: "",
    dbPath: "",
    uploadsDir: "",
    backupsDir: "",
    clientDir: "",
    migrationsDir: "",
    secureCookies: false,
    isProduction: true,
    anthropicApiKey: prefs.apiKey,
    model: prefs.model,
    markingModel: prefs.markingModel,
    tutorModel: prefs.tutorModel,
    strongModel: prefs.strongModel,
    refusalFallback: prefs.refusalFallback,
    efforts: { tutor: "medium", marking: "medium", remark: "high", transcription: "medium", generation: "high", light: "low" },
    backupIntervalHours: 0,
    backupKeep: 0,
    apiKeyHelp: "Add your Anthropic API key in Settings, under AI.",
    browser: true,
  };
  const ai = new AiService(config, db, opts.aiClient);
  const storage = new FileStorage(db, persistence.backend, relayFetcher(() => kv.getItem(RELAY_KEY)));
  const ctx: AppContext = { config, db, ai, storage };
  if (opts.fontLoader) setPdfFontLoader(opts.fontLoader);

  recomputeAll(db);
  pruneSyncOps(db);

  // ---------------------------------------------------------------- saving
  let savedAt = -1;
  // After a restore or close, nothing more is written: the old database must not overwrite the restored one.
  let stopped = false;
  let pending: Promise<void> | null = null;
  const saveNow = async () => {
    if (stopped || sqlite.totalChanges() === savedAt) return;
    const changes = sqlite.totalChanges();
    await persistence.saveDb(exportBytes(sqlite));
    // Only now: a save that failed (storage full, for example) is tried again.
    savedAt = changes;
  };
  // Changes made within a short window are saved together.
  const save = () => (pending ??= new Promise<void>((resolve, reject) => setTimeout(() => {
    pending = null;
    saveNow().then(resolve, reject);
  }, 250)));
  await saveNow();
  const timer = opts.autosaveMs ? setInterval(() => void save().catch((e) => console.error("Saving failed", e)), opts.autosaveMs) : null;

  // ---------------------------------------------------------------- routes
  const app = new LocalApp();
  const fastify = app as unknown as Parameters<typeof registerCurriculumRoutes>[0];
  app.get("/api/health", async () => ({ ok: true }));
  // One person on one device: there is no sign-in.
  app.get("/api/auth/state", async () => ({ needsSetup: false, user: { username: "Student" }, local: true }));
  app.post("/api/auth/logout", async () => ({ ok: true }));
  registerCurriculumRoutes(fastify, ctx);
  registerStudyRoutes(fastify, ctx);
  registerQuestionRoutes(fastify, ctx);
  registerWorkspaceRoutes(fastify, ctx);
  registerBookletRoutes(fastify, ctx);
  registerFlashcardRoutes(fastify, ctx);
  registerSystemRoutes(fastify, ctx);

  app.get("/api/local/state", async () => {
    const p = readPrefs(kv);
    const n = (t: typeof attempts | typeof workspaceDocuments | typeof filesTable) => db.select({ n: count() }).from(t).get()?.n ?? 0;
    return {
      model: config.model,
      markingModel: config.markingModel,
      tutorModel: config.tutorModel,
      strongModel: config.strongModel,
      refusalFallback: config.refusalFallback,
      keySaved: Boolean(p.apiKey),
      keyEnding: p.apiKey ? p.apiKey.slice(-4) : null,
      pearsonRelay: kv.getItem(RELAY_KEY),
      lastBackupAt: kv.getItem(BACKUP_KEY),
      hasWork: n(attempts) + n(workspaceDocuments) + n(filesTable) > 0,
    };
  });

  const modelId = z.string().trim().min(3).max(100).regex(/^[a-z0-9.\-]+$/, "Use the model ID, for example claude-sonnet-5-5.");
  app.patch("/api/local/ai", async (req) => {
    const input = body(
      req as never,
      z.object({
        apiKey: z.string().trim().max(400).nullable().optional(),
        model: modelId.optional(),
        markingModel: modelId.nullable().optional(),
        tutorModel: modelId.nullable().optional(),
        strongModel: modelId.optional(),
        refusalFallback: z.enum(["off", "default"]).optional(),
      }),
    );
    const p = readPrefs(kv);
    if (input.apiKey !== undefined) {
      const key = input.apiKey || null;
      if (key && !key.startsWith("sk-ant-")) throw badRequest("That does not look like an Anthropic API key. Keys start with sk-ant-.");
      p.apiKey = key;
      ai.setApiKey(key);
    }
    if (input.model) p.model = config.model = input.model;
    if (input.markingModel !== undefined) p.markingModel = config.markingModel = input.markingModel;
    if (input.tutorModel !== undefined) p.tutorModel = config.tutorModel = input.tutorModel;
    if (input.strongModel) p.strongModel = config.strongModel = input.strongModel;
    if (input.refusalFallback) p.refusalFallback = config.refusalFallback = input.refusalFallback;
    kv.setItem(AI_KEY, JSON.stringify(p));
    return ai.status();
  });

  app.patch("/api/local/relay", async (req) => {
    const input = body(req as never, z.object({ url: z.string().trim().max(300).nullable() }));
    if (!input.url) {
      kv.removeItem(RELAY_KEY);
      return { pearsonRelay: null };
    }
    const relay = relayOrigin(input.url);
    // Saved only after it has fetched a real Pearson file, so a saved relay is one that works.
    const sample = db.select({ url: filesTable.sourceUrl, pages: filesTable.pageCount }).from(filesTable).where(like(filesTable.sourceUrl, "https://qualifications.pearson.com/%")).orderBy(filesTable.size).limit(1).get();
    if (!sample?.url) throw badRequest("The Pearson papers are not set up on this device yet. Close the app, open it again and retry.");
    let res: Response;
    try {
      res = await fetch(viaRelay(relay, sample.url), { credentials: "omit" });
    } catch (err) {
      throw badRequest(
        `${relay} did not answer in a way the app can read (${err instanceof Error ? err.message : String(err)}). A new relay can take a few minutes to start. Check the address, then try again.`,
      );
    }
    const bytes = new Uint8Array(await res.arrayBuffer());
    const pdf = String.fromCharCode(...bytes.subarray(0, 5)) === "%PDF-";
    if (!res.ok || !pdf) {
      const said = !pdf && (res.headers.get("content-type") ?? "").startsWith("text/plain") ? ` It said: ${new TextDecoder().decode(bytes.subarray(0, 200))}` : "";
      throw badRequest(`${relay} answered, but did not return a Pearson paper (${res.ok ? "the reply was not a PDF" : `status ${res.status}`}).${said}`);
    }
    kv.setItem(RELAY_KEY, relay);
    return { pearsonRelay: relay };
  });

  const handle = async (request: Request) => {
    const res = await app.handle(request);
    if (sqlite.totalChanges() !== savedAt) {
      const saving = save();
      // A change is on the device's storage before the page hears it succeeded.
      if (request.method !== "GET") {
        try {
          await saving;
        } catch (err) {
          console.error("Saving failed", err);
          void res.body?.cancel().catch(() => undefined); // for example an answer from the tutor
          return Response.json({ error: storageProblem(err), code: "storage" }, { status: 507 });
        }
      } else saving.catch((e) => console.error("Saving failed", e));
    }
    return res;
  };

  return {
    app,
    ctx,
    handle,
    save: () => saveNow(),
    async exportBackup() {
      await saveNow();
      const createdAt = new Date().toISOString();
      // PDFs from Pearson, MadAsMaths and Physics & Maths Tutor are left out: they download again when opened.
      const pearson = new Set(db.select({ id: filesTable.id }).from(filesTable).where(isNotNull(filesTable.sourceUrl)).all().map((r) => r.id));
      const blobs = (await persistence.allBlobs()).filter((b) => !pearson.has(b.id));
      const blob = writeBackup({ db: exportBytes(sqlite), files: blobs.map((b) => ({ id: b.id, mime: b.mime, data: new Uint8Array(b.data) })), createdAt });
      return { blob, name: `IAL-Study-backup-${createdAt.slice(0, 10)}.tar`, createdAt };
    },
    markBackedUp(createdAt) {
      kv.setItem(BACKUP_KEY, createdAt);
    },
    async restoreBackup(bytes) {
      const contents = readBackup(bytes);
      // Open it first: a damaged or incompatible file fails here and changes nothing.
      const check = await openLocalDb(contents.db, opts.wasmUrl);
      // Backups hold no Pearson PDFs or booklets. Copies already on this device are kept; the rest download again when opened.
      const inBackup = new Set(contents.files.map((f) => f.id));
      const pearsonRows = check.db.select({ id: filesTable.id, storagePath: filesTable.storagePath }).from(filesTable).where(isNotNull(filesTable.sourceUrl)).all();
      const pearsonIds = new Set(pearsonRows.map((r) => r.id));
      const onDevice = (await persistence.allBlobs()).filter((b) => pearsonIds.has(b.id) && !inBackup.has(b.id));
      const kept = new Set([...inBackup, ...onDevice.map((b) => b.id)]);
      for (const r of pearsonRows) {
        const storagePath = kept.has(r.id) ? `idb:${r.id}` : "";
        if (storagePath !== r.storagePath) check.db.update(filesTable).set({ storagePath }).where(eq(filesTable.id, r.id)).run();
      }
      const restored = exportBytes(check.sqlite);
      check.sqlite.close();
      if (timer) clearInterval(timer);
      await pending?.catch(() => undefined);
      stopped = true;
      await persistence.replaceAll(restored, [...contents.files, ...onDevice.map((b) => ({ id: b.id, mime: b.mime, data: new Uint8Array(b.data) }))]);
    },
    close() {
      if (timer) clearInterval(timer);
      stopped = true;
      sqlite.close();
    },
  };
}

/** Sends the page's requests to /api/ to the local server instead of the network. */
/** What to tell the student when the iPad did not store a change. */
export function storageProblem(err: unknown): string {
  const { name, message } = err instanceof Error || err instanceof DOMException ? err : { name: "Error", message: String(err) };
  if (name === "QuotaExceededError") return "The iPad's storage is full, so this was not saved. Free some space in the iPad's Settings, under General, iPad Storage. Then try again.";
  return `The iPad did not store this (${name}: ${message}). Try again. If it keeps happening, close the app, open it again and check your last lines of work.`;
}

export function interceptFetch(server: LocalServer) {
  const realFetch = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init);
    const url = new URL(request.url);
    if (url.origin === location.origin && url.pathname.startsWith("/api/")) return server.handle(request);
    return realFetch(input, init);
  };
}

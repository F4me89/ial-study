import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { connection, type Connection } from "@shared/idb";
import type { SyncOp } from "@shared/sync";
import type { DocumentBundle, WorkspacePage } from "./types";

// Local copy of workspace documents and the queue of changes not yet confirmed by the server.
// Every change is written to the queue and to the local copy in one transaction, so a crash or
// a closed tab never loses a stroke, and an offline reload shows the latest state.

export interface QueuedOp {
  seq?: number;
  documentId: string;
  op: SyncOp;
  queuedAt: number;
}

export interface LocalStroke {
  id: string;
  documentId: string;
  pageId: string;
  tool: "pen" | "highlighter";
  color: string;
  width: number;
  points: string;
  createdAt: number;
  deleted: boolean;
  stateTs: number;
}

export type LocalPage = WorkspacePage;

export interface LocalDoc {
  id: string;
  meta: Omit<DocumentBundle, "pages" | "strokes">;
  cachedAt: number;
}

export interface CachedFile {
  id: string;
  data: ArrayBuffer;
}

/** Kept apart from the file data so eviction can read sizes without loading every PDF. */
export interface CachedFileMeta {
  id: string;
  mime: string;
  size: number;
  usedAt: number;
}

interface LocalSchema extends DBSchema {
  ops: { key: number; value: QueuedOp; indexes: { documentId: string } };
  docs: { key: string; value: LocalDoc };
  pages: { key: string; value: LocalPage; indexes: { documentId: string } };
  strokes: { key: string; value: LocalStroke; indexes: { documentId: string } };
  files: { key: string; value: CachedFile };
  fileMeta: { key: string; value: CachedFileMeta };
}

class NoStorage extends Error {
  override name = "NoStorage";
}

/** Storage worked in this visit. If it stops, that is an error: changes may be waiting in it. */
let opened = false;

const store: Connection<LocalSchema> = connection(() => {
  if (typeof indexedDB === "undefined") return Promise.reject(new NoStorage("Local storage is not available on this device."));
  return openDB<LocalSchema>("ial-study", 1, {
    upgrade(db) {
      const ops = db.createObjectStore("ops", { keyPath: "seq", autoIncrement: true });
      ops.createIndex("documentId", "documentId");
      db.createObjectStore("docs", { keyPath: "id" });
      const pages = db.createObjectStore("pages", { keyPath: "id" });
      pages.createIndex("documentId", "documentId");
      const strokes = db.createObjectStore("strokes", { keyPath: "id" });
      strokes.createIndex("documentId", "documentId");
      db.createObjectStore("files", { keyPath: "id" });
      db.createObjectStore("fileMeta", { keyPath: "id" });
    },
    // A newer version of the app opened the database in another tab.
    blocking: () => store.drop(),
    terminated: () => store.drop(),
  }).then((db) => {
    opened = true;
    return db;
  }, (err: unknown) => {
    throw new NoStorage(`Local storage is not available on this device (${err instanceof Error ? err.message : String(err)}).`);
  });
});

/** Runs the work in this device's storage. Without storage, the app works from the server alone. */
async function use<T>(work: (db: IDBPDatabase<LocalSchema>) => Promise<T>, without: () => T): Promise<T> {
  try {
    return await store.run(work);
  } catch (err) {
    if (err instanceof NoStorage && !opened) return without();
    throw err;
  }
}

/** Applies a sync operation to local records. Later timestamps win, as on the server. */
export function applyOpToRecords(op: SyncOp, strokes: Map<string, LocalStroke>, pages: Map<string, LocalPage>, doc?: { timerElapsedSec: number }) {
  switch (op.kind) {
    case "stroke.add": {
      if (!strokes.has(op.stroke.id)) {
        strokes.set(op.stroke.id, { ...op.stroke, documentId: op.documentId, deleted: false, stateTs: op.ts });
      }
      break;
    }
    case "stroke.delete":
    case "stroke.restore": {
      for (const id of op.strokeIds) {
        const s = strokes.get(id);
        if (s && op.ts >= s.stateTs) strokes.set(id, { ...s, deleted: op.kind === "stroke.delete", stateTs: op.ts });
      }
      break;
    }
    case "page.add": {
      if (!pages.has(op.page.id)) {
        pages.set(op.page.id, {
          id: op.page.id,
          documentId: op.documentId,
          kind: op.page.kind,
          fileId: null,
          pdfPage: null,
          questionId: op.page.questionId,
          label: op.page.label,
          width: op.page.width,
          height: op.page.height,
          sortKey: op.page.sortKey,
          createdAt: new Date(op.ts).toISOString(),
          deletedAt: null,
        });
      }
      break;
    }
    case "page.delete":
    case "page.restore": {
      const p = pages.get(op.pageId);
      if (p && p.kind !== "pdf") pages.set(op.pageId, { ...p, deletedAt: op.kind === "page.delete" ? new Date(op.ts).toISOString() : null });
      break;
    }
    case "document.timer": {
      if (doc) doc.timerElapsedSec = Math.max(doc.timerElapsedSec, op.elapsedSec);
      break;
    }
  }
}

/**
 * Stores a freshly fetched document, then re-applies changes still waiting in the queue so they
 * are not lost when the server copy is older than the local one.
 */
export async function storeBundle(bundle: DocumentBundle): Promise<{ pages: LocalPage[]; strokes: LocalStroke[]; meta: LocalDoc["meta"]; pendingOps: number }> {
  const fresh = () => {
    const strokes = new Map<string, LocalStroke>(
      bundle.strokes.map((s) => [s.id, { ...s, documentId: bundle.document.id, tool: s.tool as "pen" | "highlighter", deleted: false, stateTs: 0 }]),
    );
    const pages = new Map<string, LocalPage>(bundle.pages.map((p) => [p.id, p]));
    const { pages: _p, strokes: _s, ...meta } = bundle;
    return { strokes, pages, meta: { ...meta, document: { ...meta.document } } };
  };
  const result = ({ strokes, pages, meta }: ReturnType<typeof fresh>, pendingOps: number) => ({ pages: [...pages.values()], strokes: [...strokes.values()], meta, pendingOps });
  return use(
    async (db) => {
      const copy = fresh();
      const tx = db.transaction(["ops", "docs", "pages", "strokes"], "readwrite");
      const queued = await tx.objectStore("ops").index("documentId").getAll(bundle.document.id);
      for (const q of queued) applyOpToRecords(q.op, copy.strokes, copy.pages, copy.meta.document);
      const pageStore = tx.objectStore("pages");
      const strokeStore = tx.objectStore("strokes");
      for (const key of await pageStore.index("documentId").getAllKeys(bundle.document.id)) await pageStore.delete(key);
      for (const key of await strokeStore.index("documentId").getAllKeys(bundle.document.id)) await strokeStore.delete(key);
      for (const p of copy.pages.values()) await pageStore.put(p);
      for (const s of copy.strokes.values()) await strokeStore.put(s);
      await tx.objectStore("docs").put({ id: bundle.document.id, meta: copy.meta, cachedAt: Date.now() });
      await tx.done;
      return result(copy, queued.length);
    },
    () => result(fresh(), 0),
  );
}

export async function loadLocalDocument(documentId: string): Promise<{ pages: LocalPage[]; strokes: LocalStroke[]; meta: LocalDoc["meta"]; cachedAt: number } | null> {
  return use(
    async (db) => {
      const doc = await db.get("docs", documentId);
      if (!doc) return null;
      const pages = await db.getAllFromIndex("pages", "documentId", documentId);
      const strokes = await db.getAllFromIndex("strokes", "documentId", documentId);
      return { pages, strokes, meta: doc.meta, cachedAt: doc.cachedAt };
    },
    () => null,
  );
}

export async function updateLocalDocMeta(documentId: string, update: (meta: LocalDoc["meta"]) => void) {
  return use(
    async (db) => {
      const tx = db.transaction("docs", "readwrite");
      const doc = await tx.store.get(documentId);
      if (doc) {
        update(doc.meta);
        await tx.store.put(doc);
      }
      await tx.done;
    },
    () => undefined,
  );
}

/** Writes queued operations and the records they change in one transaction. */
export async function writeChanges(documentId: string, ops: SyncOp[], changes: { strokes?: LocalStroke[]; pages?: LocalPage[]; timerElapsedSec?: number }) {
  return use(
    async (db) => {
      const tx = db.transaction(["ops", "strokes", "pages", "docs"], "readwrite");
      const now = Date.now();
      for (const op of ops) await tx.objectStore("ops").add({ documentId, op, queuedAt: now });
      for (const s of changes.strokes ?? []) await tx.objectStore("strokes").put(s);
      for (const p of changes.pages ?? []) await tx.objectStore("pages").put(p);
      if (changes.timerElapsedSec != null) {
        const doc = await tx.objectStore("docs").get(documentId);
        if (doc) {
          doc.meta.document.timerElapsedSec = Math.max(doc.meta.document.timerElapsedSec, changes.timerElapsedSec);
          await tx.objectStore("docs").put(doc);
        }
      }
      await tx.done;
    },
    () => {
      throw new Error("Local storage is not available on this device.");
    },
  );
}

export async function readQueue(limit: number): Promise<QueuedOp[]> {
  return use(
    async (db) => {
      const out: QueuedOp[] = [];
      let cursor = await db.transaction("ops").store.openCursor();
      while (cursor && out.length < limit) {
        out.push(cursor.value);
        cursor = await cursor.continue();
      }
      return out;
    },
    () => [],
  );
}

export async function removeQueued(seqs: number[]) {
  if (!seqs.length) return;
  return use(
    async (db) => {
      const tx = db.transaction("ops", "readwrite");
      for (const s of seqs) await tx.store.delete(s);
      await tx.done;
    },
    () => undefined,
  );
}

export async function queueCount(documentId?: string): Promise<number> {
  return use(
    async (db) => {
      return documentId ? db.countFromIndex("ops", "documentId", documentId) : db.count("ops");
    },
    () => 0,
  );
}

export async function forgetDocument(documentId: string) {
  return use(
    async (db) => {
      const tx = db.transaction(["ops", "docs", "pages", "strokes"], "readwrite");
      for (const store of ["pages", "strokes", "ops"] as const) {
        const s = tx.objectStore(store);
        for (const key of await s.index("documentId").getAllKeys(documentId)) await s.delete(key);
      }
      await tx.objectStore("docs").delete(documentId);
      await tx.done;
    },
    () => undefined,
  );
}

// ------------------------------------------------------------------ cached PDF files

const FILE_CACHE_LIMIT = 400 * 1024 * 1024;

export async function getCachedFile(id: string): Promise<ArrayBuffer | null> {
  return use(
    async (db) => {
      try {
        const f = await db.get("files", id);
        if (!f) return null;
        const meta = await db.get("fileMeta", id);
        if (meta) void db.put("fileMeta", { ...meta, usedAt: Date.now() }).catch(() => undefined);
        return f.data;
      } catch {
        return null;
      }
    },
    () => null,
  );
}

export async function putCachedFile(id: string, data: ArrayBuffer, mime: string) {
  return use(
    async (db) => {
      try {
        const tx = db.transaction(["files", "fileMeta"], "readwrite");
        await Promise.all([tx.objectStore("files").put({ id, data }), tx.objectStore("fileMeta").put({ id, mime, size: data.byteLength, usedAt: Date.now() }), tx.done]);
        const all = await db.getAll("fileMeta");
        let total = all.reduce((s, f) => s + f.size, 0);
        if (total <= FILE_CACHE_LIMIT) return;
        for (const f of all.sort((a, b) => a.usedAt - b.usedAt)) {
          if (total <= FILE_CACHE_LIMIT) break;
          if (f.id === id) continue;
          const del = db.transaction(["files", "fileMeta"], "readwrite");
          await Promise.all([del.objectStore("files").delete(f.id), del.objectStore("fileMeta").delete(f.id), del.done]);
          total -= f.size;
        }
      } catch {
        // Storage full: the file is still usable from the network.
      }
    },
    () => undefined,
  );
}

/** Space used and available, where the browser reports it. */
export async function storageEstimate(): Promise<{ usage: number; quota: number; persisted: boolean } | null> {
  if (!navigator.storage?.estimate) return null;
  const e = await navigator.storage.estimate();
  const persisted = navigator.storage.persisted ? await navigator.storage.persisted() : false;
  return { usage: e.usage ?? 0, quota: e.quota ?? 0, persisted };
}

/** Asks the browser not to evict local data (granted automatically for installed web apps). */
export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false;
  try {
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

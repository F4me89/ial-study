import { create } from "zustand";
import type { SyncOp, SyncResponse } from "@shared/sync";
import { ApiError, api } from "./api";
import { queueCount, readQueue, removeQueued, writeChanges, type LocalPage, type LocalStroke, type QueuedOp } from "./db";
import { LOCAL } from "./mode";

// Sends queued workspace changes to the server. Each operation has an id, so sending a batch
// twice is harmless. The status shown to the student is one of five states.

export type SyncStatus = "saved" | "saving" | "offline" | "waiting" | "failed";

interface SyncState {
  status: SyncStatus;
  pending: number;
  lastSavedAt: number | null;
  /** Problem that needs the student's attention; stays until dismissed. */
  error: string | null;
  /** True when changes could not be stored on this device and live only in memory. */
  memoryOnly: boolean;
  dismissError: () => void;
}

export const useSync = create<SyncState>((set) => ({
  status: "saved",
  pending: 0,
  lastSavedAt: null,
  error: null,
  memoryOnly: false,
  dismissError: () => set({ error: null }),
}));

const BATCH_OPS = 200;
const BATCH_BYTES = 3 * 1024 * 1024;
const BACKOFF = [1000, 2000, 4000, 8000, 15000, 30000];

let inFlight: Promise<void> | null = null;
let rerun = false;
let failures = 0;
let retryTimer: ReturnType<typeof setTimeout> | null = null;
let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let firstQueuedAt: number | null = null;
/** Fallback queue when IndexedDB cannot be used. */
const memoryQueue: QueuedOp[] = [];
let memorySeq = -1;
/** Changes on their way to this device's storage. */
const writing = new Set<Promise<unknown>>();

function online() {
  // In the iPad-only version the server is in this page, so saving never needs a connection.
  return LOCAL || typeof navigator === "undefined" || navigator.onLine !== false;
}

/** Changes in this device's storage at the last count, for when the storage does not answer. */
let stored = 0;

async function refreshCount() {
  stored = await queueCount().catch(() => stored);
  const n = stored + memoryQueue.length;
  useSync.setState({ pending: n, ...(memoryQueue.length ? {} : { memoryOnly: false }) });
  return n;
}

function setStatusFromState(pending: number) {
  if (inFlight) return;
  let status: SyncStatus;
  if (pending === 0) status = "saved";
  else if (!online()) status = "offline";
  else if (failures >= 3) status = "failed";
  else status = "waiting";
  useSync.setState({ status, ...(status === "saved" ? { lastSavedAt: Date.now() } : {}) });
}

/** Records a change locally and schedules sending it. */
export async function enqueue(documentId: string, ops: SyncOp[], changes: { strokes?: LocalStroke[]; pages?: LocalPage[]; timerElapsedSec?: number } = {}) {
  if (!ops.length) return;
  // Not saved from this moment, so the indicator says so before anything is written.
  if (useSync.getState().status === "saved") useSync.setState({ status: "saving" });
  const write = writeChanges(documentId, ops, changes);
  writing.add(write);
  try {
    await write;
  } catch {
    for (const op of ops) memoryQueue.push({ seq: memorySeq--, documentId, op, queuedAt: Date.now() });
    useSync.setState({
      memoryOnly: true,
      error: LOCAL
        ? "This iPad could not store your last changes (storage full or unavailable). Keep the app open until it shows Saved."
        : "This device could not store your changes (storage full or unavailable). They are being sent straight to the server. Keep this page open until it shows Saved.",
    });
  } finally {
    writing.delete(write);
  }
  await refreshCount();
  scheduleFlush();
}

function scheduleFlush() {
  const now = Date.now();
  firstQueuedAt ??= now;
  if (debounceTimer) clearTimeout(debounceTimer);
  // Send 300 ms after the last change, and at least every 2 s while writing continuously.
  const wait = now - firstQueuedAt > 2000 ? 0 : 300;
  debounceTimer = setTimeout(() => {
    debounceTimer = null;
    firstQueuedAt = null;
    void flush();
  }, wait);
}

function scheduleRetry() {
  if (retryTimer) clearTimeout(retryTimer);
  const delay = BACKOFF[Math.min(failures - 1, BACKOFF.length - 1)] ?? 30000;
  retryTimer = setTimeout(() => {
    retryTimer = null;
    void flush();
  }, delay);
}

async function nextBatch(): Promise<QueuedOp[]> {
  const fromDb = await readQueue(BATCH_OPS).catch((err) => {
    // Changes that exist only in memory are sent even when the storage does not answer.
    if (memoryQueue.length) return [];
    throw err;
  });
  const all = [...memoryQueue.slice(0, BATCH_OPS), ...fromDb].slice(0, BATCH_OPS);
  const out: QueuedOp[] = [];
  let bytes = 0;
  for (const q of all) {
    const size = JSON.stringify(q.op).length;
    if (out.length && bytes + size > BATCH_BYTES) break;
    out.push(q);
    bytes += size;
  }
  return out;
}

async function removeSent(batch: QueuedOp[], opIds: Set<string>) {
  const dbSeqs: number[] = [];
  for (const q of batch) {
    if (!opIds.has(q.op.opId)) continue;
    if (q.seq != null && q.seq >= 0) dbSeqs.push(q.seq);
    else {
      const i = memoryQueue.indexOf(q);
      if (i >= 0) memoryQueue.splice(i, 1);
    }
  }
  await removeQueued(dbSeqs);
}

async function send(batch: QueuedOp[]): Promise<SyncResponse> {
  return api.post<SyncResponse>("/api/sync", { ops: batch.map((q) => q.op) });
}

async function runFlush() {
  for (;;) {
    const batch = await nextBatch();
    if (!batch.length) break;
    if (!online()) {
      useSync.setState({ status: "offline" });
      return;
    }
    useSync.setState({ status: "saving" });
    try {
      const res = await send(batch);
      const done = new Set([...res.applied, ...res.rejected.map((r) => r.opId)]);
      await removeSent(batch, done);
      if (res.rejected.length) {
        useSync.setState({ error: `Some changes could not be saved: ${[...new Set(res.rejected.map((r) => r.reason))].join("; ")}.` });
      }
      if (failures && LOCAL && !res.rejected.length) useSync.setState({ error: null }); // it works again
      failures = 0;
      useSync.setState({ lastSavedAt: Date.now() });
    } catch (err) {
      if (err instanceof ApiError && err.status === 400 && batch.length > 1) {
        // One malformed operation rejects the whole batch. Send one at a time to find it.
        for (const q of batch) {
          try {
            const res = await send([q]);
            await removeSent([q], new Set([...res.applied, ...res.rejected.map((r) => r.opId)]));
          } catch (e) {
            if (e instanceof ApiError && e.status === 400) {
              await removeSent([q], new Set([q.op.opId]));
              useSync.setState({ error: `A change could not be saved and was discarded: ${e.message}` });
            } else throw e;
          }
        }
        continue;
      }
      if (err instanceof ApiError && err.status === 400) {
        await removeSent(batch, new Set(batch.map((q) => q.op.opId)));
        useSync.setState({ error: `A change could not be saved and was discarded: ${err.message}` });
        continue;
      }
      failures++;
      if (err instanceof ApiError && err.code === "storage") useSync.setState({ error: err.message });
      if (err instanceof ApiError && err.status === 401) {
        useSync.setState({ error: "You are signed out. Sign in again: your changes are kept on this device and will be sent then." });
      }
      // Stop here; a retry is scheduled with backoff.
      rerun = false;
      scheduleRetry();
      return;
    }
  }
}

/** Sends everything queued. Resolves when the queue is empty or a send failed. */
export function flush(): Promise<void> {
  if (inFlight) {
    rerun = true;
    return inFlight;
  }
  inFlight = (async () => {
    try {
      do {
        rerun = false;
        await runFlush();
      } while (rerun);
    } catch (err) {
      // Local storage failed while reading the queue.
      failures++;
      useSync.setState({ error: `Saving stopped: ${err instanceof Error ? err.message : String(err)}` });
      scheduleRetry();
    } finally {
      inFlight = null;
      setStatusFromState(await refreshCount());
    }
  })();
  return inFlight;
}

/** Waits until a document's changes are all on the server, or the timeout passes. */
export async function waitForSync(documentId: string, timeoutMs = 20000): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    await Promise.allSettled([...writing]);
    await flush();
    const left = (await queueCount(documentId)) + memoryQueue.filter((q) => q.documentId === documentId).length;
    if (left === 0) return true;
    if (!online()) return false;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

let started = false;
export function startSync() {
  if (started) return;
  started = true;
  window.addEventListener("online", () => {
    failures = 0;
    void flush();
  });
  window.addEventListener("offline", () => void refreshCount().then(setStatusFromState));
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") void flush();
  });
  window.addEventListener("pagehide", () => void flush());
  setInterval(() => {
    if (useSync.getState().pending > 0 && !inFlight && !retryTimer) void flush();
  }, 20000);
  void refreshCount().then((n) => {
    setStatusFromState(n);
    if (n) void flush();
  });
}

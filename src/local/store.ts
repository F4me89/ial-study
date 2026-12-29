import { openDB, type DBSchema } from "idb";
import { connection, type Connection } from "@shared/idb";
import type { BlobBackend } from "../server/services/storage";

// Everything the iPad-only version keeps, in the browser's IndexedDB:
// the database file, and the uploaded PDFs and answer images by content hash.

interface LocalStore extends DBSchema {
  kv: { key: string; value: { key: string; value: unknown } };
  blobs: { key: string; value: { id: string; mime: string; data: ArrayBuffer } };
}

const NAME = "ial-local";

export type Store = Connection<LocalStore>;

/** Reading or saving the database takes about a second at most. After this long, the connection is dead. */
const ANSWER_MS = 20_000;

export function openStore(): Store {
  const store: Store = connection(
    () =>
      openDB<LocalStore>(NAME, 1, {
        upgrade(db) {
          db.createObjectStore("kv", { keyPath: "key" });
          db.createObjectStore("blobs", { keyPath: "id" });
        },
        terminated: () => store.drop(),
      }),
  );
  return store;
}

export async function loadDbBytes(store: Store): Promise<Uint8Array | null> {
  const row = await store.run((db) => db.get("kv", "db"), ANSWER_MS);
  return row?.value instanceof Uint8Array ? row.value : row?.value instanceof ArrayBuffer ? new Uint8Array(row.value) : null;
}

export async function saveDbBytes(store: Store, bytes: Uint8Array) {
  await store.run((db) => db.put("kv", { key: "db", value: bytes }), ANSWER_MS);
}

function copy(data: Uint8Array): ArrayBuffer {
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
}

export function idbBackend(store: Store): BlobBackend {
  return {
    async write(id, mime, data) {
      await store.run(async (db) => {
        const existing = await db.getKey("blobs", id);
        if (existing === undefined) await db.put("blobs", { id, mime, data: copy(data) });
      });
      return `idb:${id}`;
    },
    async read(storagePath) {
      const row = await store.run((db) => db.get("blobs", storagePath.replace(/^idb:/, "")));
      return row ? new Uint8Array(row.data) : null;
    },
    async remove(storagePath) {
      await store.run((db) => db.delete("blobs", storagePath.replace(/^idb:/, "")));
    },
  };
}

export async function allBlobs(store: Store) {
  return store.run((db) => db.getAll("blobs"));
}

/** Replaces everything: used when a backup is restored. */
export async function replaceAll(store: Store, dbBytes: Uint8Array, blobs: { id: string; mime: string; data: Uint8Array }[]) {
  await store.run(async (db) => {
    const tx = db.transaction(["kv", "blobs"], "readwrite");
    await tx.objectStore("blobs").clear();
    for (const b of blobs) await tx.objectStore("blobs").put({ id: b.id, mime: b.mime, data: copy(b.data) });
    await tx.objectStore("kv").put({ key: "db", value: dbBytes });
    await tx.done;
  });
}

/** Storage for the local server in this browser's IndexedDB. */
export async function idbPersistence() {
  const store = openStore();
  return {
    loadDb: () => loadDbBytes(store),
    saveDb: (bytes: Uint8Array) => saveDbBytes(store, bytes),
    backend: idbBackend(store),
    allBlobs: () => allBlobs(store),
    replaceAll: (db: Uint8Array, blobs: { id: string; mime: string; data: Uint8Array }[]) => replaceAll(store, db, blobs),
  };
}

import type { KeyValue, Persistence } from "./server";

// In-memory storage with the same interface as IndexedDB, for tests.

export function memoryPersistence(): Persistence & { saves: number } {
  let db: Uint8Array | null = null;
  const blobs = new Map<string, { id: string; mime: string; data: ArrayBuffer }>();
  const p = {
    saves: 0,
    async loadDb() {
      return db;
    },
    async saveDb(bytes: Uint8Array) {
      db = bytes.slice();
      p.saves++;
    },
    backend: {
      async write(id: string, mime: string, data: Uint8Array) {
        if (!blobs.has(id)) blobs.set(id, { id, mime, data: data.slice().buffer as ArrayBuffer });
        return `idb:${id}`;
      },
      async read(path: string) {
        const b = blobs.get(path.replace(/^idb:/, ""));
        return b ? new Uint8Array(b.data) : null;
      },
      async remove(path: string) {
        blobs.delete(path.replace(/^idb:/, ""));
      },
    },
    async allBlobs() {
      return [...blobs.values()];
    },
    async replaceAll(newDb: Uint8Array, list: { id: string; mime: string; data: Uint8Array }[]) {
      db = newDb.slice();
      blobs.clear();
      for (const b of list) blobs.set(b.id, { id: b.id, mime: b.mime, data: b.data.slice().buffer as ArrayBuffer });
    },
  };
  return p;
}

export function memoryKv(): KeyValue {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) };
}

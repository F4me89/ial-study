import type { IDBPDatabase } from "idb";
import { describe, expect, it, vi } from "vitest";
import { connection } from "../../src/shared/idb";

// iPadOS can cut the connection to IndexedDB while the app is open.

interface Fake {
  n: number;
  cut: boolean;
  close: () => void;
}

function setup() {
  const opened: Fake[] = [];
  const store = connection<unknown>(async () => {
    const db: Fake = { n: opened.length + 1, cut: false, close: () => void (db.cut = true) };
    opened.push(db);
    return db as unknown as IDBPDatabase<unknown>;
  });
  const use = vi.fn(async (db: IDBPDatabase<unknown>) => {
    const f = db as unknown as Fake;
    if (f.cut) throw new DOMException("Connection to Indexed Database server lost. Refresh the page to try again", "UnknownError");
    return f.n;
  });
  return { opened, store, use };
}

describe("a connection to the browser's storage", () => {
  it("is opened once and kept", async () => {
    const { opened, store, use } = setup();
    expect(opened).toHaveLength(0);
    expect(await Promise.all([store.run(use), store.run(use)])).toEqual([1, 1]);
    expect(opened).toHaveLength(1);
  });

  it("is opened again when it was cut, once for everything that was waiting", async () => {
    const { opened, store, use } = setup();
    await store.run(use);
    opened[0].cut = true;
    expect(await Promise.all([store.run(use), store.run(use), store.run(use)])).toEqual([2, 2, 2]);
    expect(opened).toHaveLength(2);
  });

  it("counts as cut when it does not answer in time", async () => {
    const { opened, store } = setup();
    const work = vi.fn((db: IDBPDatabase<unknown>) => ((db as unknown as Fake).n === 1 ? new Promise<number>(() => undefined) : Promise.resolve(2)));
    expect(await store.run(work, 20)).toBe(2);
    expect(opened[0].cut).toBe(true);
  });

  it("passes on a problem that lasts, and does not try again when the storage is full", async () => {
    const { opened, store } = setup();
    const broken = vi.fn(async () => Promise.reject(new DOMException("broken", "UnknownError")));
    await expect(store.run(broken)).rejects.toThrow("broken");
    expect(broken).toHaveBeenCalledTimes(2);
    const full = vi.fn(async () => Promise.reject(new DOMException("full", "QuotaExceededError")));
    await expect(store.run(full)).rejects.toThrow("full");
    expect(full).toHaveBeenCalledTimes(1);
    expect(opened).toHaveLength(3); // two for the broken work, one after it
  });
});

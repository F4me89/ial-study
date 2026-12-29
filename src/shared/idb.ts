import type { IDBPDatabase } from "idb";

// iPadOS sometimes cuts a web app's connection to IndexedDB while the app stays open, for example
// after it was in the background ("Connection to Indexed Database server lost"). Every read and
// write on the old connection then fails until the page is loaded again. This opens a new
// connection and does the work once more.

/** Problems that a new connection does not solve. */
const NOT_THE_CONNECTION = new Set(["QuotaExceededError", "ConstraintError", "DataError", "DataCloneError", "VersionError"]);

class NoAnswer extends Error {
  override name = "NoAnswer";
}

function answerWithin<T>(work: Promise<T>, ms: number | undefined): Promise<T> {
  if (!ms) return work;
  let timer: ReturnType<typeof setTimeout>;
  const late = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new NoAnswer(`no answer in ${ms / 1000} seconds`)), ms);
  });
  return Promise.race([work, late]).finally(() => clearTimeout(timer));
}

export interface Connection<S> {
  /**
   * Does the work, on a new connection if the current one was cut. The work must be safe to do twice.
   * `answerMs`: a connection that takes longer than this counts as cut.
   */
  run<T>(work: (db: IDBPDatabase<S>) => Promise<T>, answerMs?: number): Promise<T>;
  /** Forgets the current connection. The next use opens a new one. */
  drop(): void;
}

export function connection<S>(open: () => Promise<IDBPDatabase<S>>): Connection<S> {
  let current: Promise<IDBPDatabase<S>> | null = null;
  const drop = (cut = current) => {
    if (!cut || cut !== current) return; // someone else has opened a new one already
    current = null;
    void cut.then((db) => db.close()).catch(() => undefined);
  };
  const attempt = async <T>(work: (db: IDBPDatabase<S>) => Promise<T>, answerMs?: number) => {
    const used = (current ??= open());
    try {
      return await answerWithin(used.then(work), answerMs);
    } catch (err) {
      if (NOT_THE_CONNECTION.has((err as Error | null)?.name ?? "")) throw err;
      drop(used);
      throw err;
    }
  };
  return {
    async run(work, answerMs) {
      try {
        return await attempt(work, answerMs);
      } catch (err) {
        if (NOT_THE_CONNECTION.has((err as Error | null)?.name ?? "")) throw err;
        return attempt(work, answerMs);
      }
    },
    drop: () => drop(),
  };
}

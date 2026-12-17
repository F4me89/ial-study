import type { Database as SqlJsDatabase, SqlValue } from "sql.js";

// A small subset of the better-sqlite3 API on top of sql.js (SQLite compiled to WebAssembly).
// Drizzle's better-sqlite3 driver and the services only use prepare().run/get/all/raw(),
// transaction() and pragma(), so the server code runs unchanged in the browser.

type Param = SqlValue | boolean | bigint | undefined | Date;

function toSql(v: Param): SqlValue {
  if (v === undefined) return null;
  if (typeof v === "boolean") return v ? 1 : 0;
  if (typeof v === "bigint") return Number(v);
  if (v instanceof Date) return v.getTime();
  return v;
}

function fromSql(v: SqlValue): unknown {
  return v instanceof Uint8Array ? Buffer.from(v.buffer, v.byteOffset, v.byteLength) : v;
}

export class Statement {
  constructor(
    private db: SqlJsDatabase,
    readonly source: string,
    private rawMode = false,
  ) {}

  raw(on = true) {
    return new Statement(this.db, this.source, on);
  }

  private each(params: Param[], onRow: (row: unknown) => boolean | void) {
    const st = this.db.prepare(this.source);
    try {
      if (params.length) st.bind(params.map(toSql));
      while (st.step()) {
        let row: unknown;
        if (this.rawMode) row = st.get().map(fromSql);
        else {
          const names = st.getColumnNames();
          const values = st.get();
          const obj: Record<string, unknown> = {};
          names.forEach((n, i) => (obj[n] = fromSql(values[i])));
          row = obj;
        }
        if (onRow(row) === false) break;
      }
    } finally {
      st.free();
    }
  }

  run(...params: Param[]) {
    this.each(params, () => undefined);
    const changes = this.db.getRowsModified();
    const last = this.db.exec("select last_insert_rowid()")[0]?.values[0]?.[0];
    return { changes, lastInsertRowid: typeof last === "number" ? last : 0 };
  }

  all(...params: Param[]) {
    const rows: unknown[] = [];
    this.each(params, (r) => void rows.push(r));
    return rows;
  }

  get(...params: Param[]) {
    let first: unknown;
    this.each(params, (r) => {
      first = r;
      return false;
    });
    return first;
  }
}

type TxFn<A extends unknown[], R> = ((...args: A) => R) & { deferred: (...args: A) => R; immediate: (...args: A) => R; exclusive: (...args: A) => R };

export class Database {
  private depth = 0;

  constructor(readonly sqljs: SqlJsDatabase) {}

  prepare(source: string) {
    return new Statement(this.sqljs, source);
  }

  exec(source: string) {
    this.sqljs.exec(source);
    return this;
  }

  /** Rows changed since the database was opened. The caller compares it to know when to save. */
  totalChanges(): number {
    return Number(this.sqljs.exec("select total_changes()")[0]?.values[0]?.[0] ?? 0);
  }

  pragma(source: string, opts: { simple?: boolean } = {}) {
    const res = this.sqljs.exec(`pragma ${source}`);
    if (opts.simple) return res[0]?.values[0]?.[0];
    return (res[0]?.values ?? []).map((row) => Object.fromEntries(res[0].columns.map((c, i) => [c, row[i]])));
  }

  transaction<A extends unknown[], R>(fn: (...args: A) => R): TxFn<A, R> {
    const wrapped = (mode: string) => (...args: A): R => {
      const outer = this.depth === 0;
      const sp = `tx${this.depth}`;
      this.sqljs.exec(outer ? `begin ${mode}` : `savepoint ${sp}`);
      this.depth++;
      try {
        const result = fn(...args);
        this.depth--;
        this.sqljs.exec(outer ? "commit" : `release savepoint ${sp}`);
        return result;
      } catch (err) {
        this.depth--;
        this.sqljs.exec(outer ? "rollback" : `rollback to savepoint ${sp}; release savepoint ${sp}`);
        throw err;
      }
    };
    return Object.assign(wrapped("deferred"), { deferred: wrapped("deferred"), immediate: wrapped("immediate"), exclusive: wrapped("exclusive") });
  }

  close() {
    this.sqljs.close();
  }
}

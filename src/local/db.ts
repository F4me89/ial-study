import initSqlJs, { type SqlJsStatic } from "sql.js";
import { createTableRelationsHelpers, extractTablesRelationalConfig } from "drizzle-orm";
import { BaseSQLiteDatabase, SQLiteSyncDialect } from "drizzle-orm/sqlite-core";
import { BetterSQLiteSession } from "drizzle-orm/better-sqlite3/session";
import type { Db } from "../server/db/client";
import * as schema from "../server/db/schema";
import { seedCurriculum } from "../server/db/seed";
import { sha256 } from "../server/lib/ids";
import { Database } from "./sqlite";
import journal from "../../drizzle/meta/_journal.json";

// Opens the app's database inside the browser: SQLite compiled to WebAssembly (sql.js),
// behind the better-sqlite3 interface the server code is written for.

const migrationFiles = import.meta.glob("../../drizzle/*.sql", { query: "?raw", import: "default", eager: true }) as Record<string, string>;

let SQL: Promise<SqlJsStatic> | null = null;

/** Loads the WebAssembly SQLite engine once. In the browser the .wasm file is fetched from wasmUrl. */
export function loadSqlJs(wasmUrl?: string): Promise<SqlJsStatic> {
  SQL ??= initSqlJs(wasmUrl ? { locateFile: () => wasmUrl } : undefined);
  return SQL;
}

function migrations() {
  return journal.entries.map((e) => {
    const key = Object.keys(migrationFiles).find((k) => k.endsWith(`/${e.tag}.sql`));
    if (!key) throw new Error(`Migration ${e.tag} is missing from the build.`);
    const text = migrationFiles[key];
    return { sql: text.split("--> statement-breakpoint"), bps: e.breakpoints, folderMillis: e.when, hash: sha256(text) };
  });
}

export interface LocalDb {
  db: Db;
  sqlite: Database;
}

/** Opens a database from saved bytes, or a new empty one, and brings it up to date. */
export async function openLocalDb(bytes: Uint8Array | null, wasmUrl?: string): Promise<LocalDb> {
  const SQL = await loadSqlJs(wasmUrl);
  const sqlite = new Database(bytes ? new SQL.Database(bytes) : new SQL.Database());
  sqlite.pragma("foreign_keys = ON");
  const dialect = new SQLiteSyncDialect();
  const tables = extractTablesRelationalConfig(schema, createTableRelationsHelpers);
  const relational = { fullSchema: schema, schema: tables.tables, tableNamesMap: tables.tableNamesMap };
  // The same construction drizzle's better-sqlite3 driver uses, without importing the native module.
  const session = new BetterSQLiteSession(sqlite as never, dialect, relational as never, {});
  const db = new BaseSQLiteDatabase("sync", dialect, session as never, relational as never) as unknown as Db;
  (db as unknown as { $client: Database }).$client = sqlite;
  dialect.migrate(migrations(), session as never, { migrationsFolder: "" });
  seedCurriculum(db);
  return { db, sqlite };
}

/** The database as one file, for saving on the device and for backups. */
export function exportBytes(sqlite: Database): Uint8Array {
  const bytes = sqlite.sqljs.export();
  // sql.js resets connection settings when it exports, so they are applied again.
  sqlite.pragma("foreign_keys = ON");
  return bytes;
}

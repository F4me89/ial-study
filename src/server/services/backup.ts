import { createReadStream, existsSync, mkdirSync, readdirSync, statSync, unlinkSync } from "node:fs";
import path from "node:path";
import { PassThrough, type Readable } from "node:stream";
import { isNotNull } from "drizzle-orm";
import type { Db } from "../db/client";
import { files } from "../db/schema";

// Database snapshots use SQLite's online backup API, so they are consistent while the app runs.
// The export is a tar archive of a fresh snapshot plus every uploaded file (not Pearson's PDFs).

const PREFIX = "ial-";

export async function createBackup(db: Db, backupsDir: string, keep: number): Promise<{ name: string; size: number }> {
  mkdirSync(backupsDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const name = `${PREFIX}${stamp}.sqlite`;
  const target = path.join(backupsDir, name);
  await db.$client.backup(target);
  pruneBackups(backupsDir, keep);
  return { name, size: statSync(target).size };
}

export function listBackups(backupsDir: string) {
  if (!existsSync(backupsDir)) return [];
  return readdirSync(backupsDir)
    .filter((f) => f.startsWith(PREFIX) && f.endsWith(".sqlite"))
    .map((f) => {
      const st = statSync(path.join(backupsDir, f));
      return { name: f, size: st.size, createdAt: st.mtime.toISOString() };
    })
    .sort((a, b) => b.name.localeCompare(a.name));
}

export function pruneBackups(backupsDir: string, keep: number) {
  const all = listBackups(backupsDir);
  for (const old of all.slice(Math.max(1, keep))) unlinkSync(path.join(backupsDir, old.name));
}

export function backupPath(backupsDir: string, name: string): string | null {
  if (!/^ial-[0-9TZ-]+\.sqlite$/.test(name)) return null;
  const p = path.join(backupsDir, name);
  return existsSync(p) ? p : null;
}

// ---------------------------------------------------------------------------------------------
// Minimal ustar writer (no dependency needed for a handful of entries).

function tarHeader(name: string, size: number, mtime: Date): Buffer {
  const h = Buffer.alloc(512, 0);
  let prefix = "";
  let base = name;
  if (Buffer.byteLength(name) > 100) {
    const cut = name.lastIndexOf("/", 154);
    prefix = name.slice(0, cut);
    base = name.slice(cut + 1);
  }
  h.write(base, 0, 100, "utf8");
  h.write("0000644\0", 100, 8, "ascii");
  h.write("0000000\0", 108, 8, "ascii");
  h.write("0000000\0", 116, 8, "ascii");
  h.write(size.toString(8).padStart(11, "0") + "\0", 124, 12, "ascii");
  h.write(Math.floor(mtime.getTime() / 1000).toString(8).padStart(11, "0") + "\0", 136, 12, "ascii");
  h.write("        ", 148, 8, "ascii");
  h.write("0", 156, 1, "ascii");
  h.write("ustar\0", 257, 6, "ascii");
  h.write("00", 263, 2, "ascii");
  h.write(prefix, 345, 155, "utf8");
  let sum = 0;
  for (let i = 0; i < 512; i++) sum += h[i];
  h.write(sum.toString(8).padStart(6, "0") + "\0 ", 148, 8, "ascii");
  return h;
}

function walk(dir: string, base = ""): string[] {
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) out.push(...walk(path.join(dir, e.name), rel));
    else if (e.isFile()) out.push(rel);
  }
  return out;
}

/** Streams a tar with a database snapshot (ial.sqlite) and the uploads folder. */
export async function exportArchive(db: Db, backupsDir: string, uploadsDir: string): Promise<{ stream: Readable; name: string }> {
  mkdirSync(backupsDir, { recursive: true });
  const snapshot = path.join(backupsDir, `export-${Date.now()}.tmp`);
  await db.$client.backup(snapshot);
  // PDFs from Pearson, MadAsMaths and Physics & Maths Tutor are left out: they are not the student's to copy around, and they download again when opened.
  const pearson = new Set(
    db
      .select({ p: files.storagePath })
      .from(files)
      .where(isNotNull(files.sourceUrl))
      .all()
      .map((r) => r.p)
      .filter(Boolean),
  );
  const entries: { name: string; file: string }[] = [
    { name: "ial.sqlite", file: snapshot },
    ...walk(uploadsDir)
      .filter((rel) => !pearson.has(rel))
      .map((rel) => ({ name: `uploads/${rel}`, file: path.join(uploadsDir, rel) })),
  ];
  const out = new PassThrough();
  (async () => {
    try {
      for (const e of entries) {
        const st = statSync(e.file);
        out.write(tarHeader(e.name, st.size, st.mtime));
        await new Promise<void>((resolve, reject) => {
          const rs = createReadStream(e.file);
          rs.on("error", reject);
          rs.on("end", resolve);
          rs.pipe(out, { end: false });
        });
        const pad = (512 - (st.size % 512)) % 512;
        if (pad) out.write(Buffer.alloc(pad, 0));
      }
      out.end(Buffer.alloc(1024, 0));
    } catch (err) {
      out.destroy(err as Error);
    } finally {
      try {
        unlinkSync(snapshot);
      } catch {
        // already gone
      }
    }
  })();
  return { stream: out, name: `ial-study-export-${new Date().toISOString().slice(0, 10)}.tar` };
}

/** Starts periodic backups. Returns a function that stops them. */
export function scheduleBackups(db: Db, backupsDir: string, everyHours: number, keep: number, log: (msg: string) => void) {
  if (!(everyHours > 0)) return () => {};
  const run = () =>
    createBackup(db, backupsDir, keep)
      .then((b) => log(`Backup written: ${b.name}`))
      .catch((err) => log(`Backup failed: ${err instanceof Error ? err.message : String(err)}`));
  const first = setTimeout(run, 60_000);
  const timer = setInterval(run, everyHours * 3_600_000);
  first.unref();
  timer.unref();
  return () => {
    clearTimeout(first);
    clearInterval(timer);
  };
}

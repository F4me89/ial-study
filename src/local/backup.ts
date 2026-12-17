// Backup files for the iPad-only version: a plain tar archive holding the database
// (ial.sqlite), every uploaded file, and a list of the files with their types.

const enc = new TextEncoder();
const dec = new TextDecoder();

function header(name: string, size: number, mtime: Date): Uint8Array {
  const h = new Uint8Array(512);
  const put = (s: string, off: number, len: number) => h.set(enc.encode(s).subarray(0, len), off);
  const oct = (n: number, len: number) => n.toString(8).padStart(len - 1, "0") + "\0";
  put(name, 0, 100);
  put(oct(0o644, 8), 100, 8);
  put(oct(0, 8), 108, 8);
  put(oct(0, 8), 116, 8);
  put(oct(size, 12), 124, 12);
  put(oct(Math.floor(mtime.getTime() / 1000), 12), 136, 12);
  put("        ", 148, 8);
  put("0", 156, 1);
  put("ustar\0", 257, 6);
  put("00", 263, 2);
  let sum = 0;
  for (const b of h) sum += b;
  put(sum.toString(8).padStart(6, "0") + "\0 ", 148, 8);
  return h;
}

export interface BackupContents {
  db: Uint8Array;
  files: { id: string; mime: string; data: Uint8Array }[];
  createdAt: string;
}

export function writeBackup(contents: BackupContents): Blob {
  const now = new Date(contents.createdAt);
  const parts: BlobPart[] = [];
  const add = (name: string, data: Uint8Array) => {
    parts.push(header(name, data.length, now) as BlobPart, data as BlobPart);
    const pad = (512 - (data.length % 512)) % 512;
    if (pad) parts.push(new Uint8Array(pad) as BlobPart);
  };
  const manifest = { format: "ial-study-backup", version: 1, createdAt: contents.createdAt, files: contents.files.map((f) => ({ id: f.id, mime: f.mime })) };
  add("manifest.json", enc.encode(JSON.stringify(manifest)));
  add("ial.sqlite", contents.db);
  for (const f of contents.files) add(`files/${f.id}`, f.data);
  parts.push(new Uint8Array(1024) as BlobPart);
  return new Blob(parts, { type: "application/x-tar" });
}

export function readBackup(bytes: Uint8Array): BackupContents {
  const entries = new Map<string, Uint8Array>();
  let off = 0;
  while (off + 512 <= bytes.length) {
    const h = bytes.subarray(off, off + 512);
    if (h.every((b) => b === 0)) break;
    const name = dec.decode(h.subarray(0, 100)).replace(/\0.*$/s, "");
    const size = parseInt(dec.decode(h.subarray(124, 136)).replace(/\0.*$/s, "").trim() || "0", 8);
    off += 512;
    entries.set(name, bytes.slice(off, off + size));
    off += Math.ceil(size / 512) * 512;
  }
  const manifestBytes = entries.get("manifest.json");
  const db = entries.get("ial.sqlite");
  if (!manifestBytes || !db) throw new Error("This is not an IAL Study backup file.");
  const manifest = JSON.parse(dec.decode(manifestBytes)) as { format?: string; createdAt: string; files: { id: string; mime: string }[] };
  if (manifest.format !== "ial-study-backup") throw new Error("This is not an IAL Study backup file.");
  const files = manifest.files.map((f) => {
    const data = entries.get(`files/${f.id}`);
    if (!data) throw new Error(`The backup is incomplete: file ${f.id} is missing.`);
    return { id: f.id, mime: f.mime, data };
  });
  if (new TextDecoder().decode(db.subarray(0, 15)) !== "SQLite format 3") throw new Error("The database in this backup is damaged.");
  return { db, files, createdAt: manifest.createdAt };
}

import { copyFileSync, existsSync, rmSync } from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { loadConfig } from "../config";
import { listBackups } from "../services/backup";

// Usage (with the server stopped):
//   npm run db:restore              lists the available backups
//   npm run db:restore -- <name>    restores that backup
// The current database is copied to <name>.before-restore first, so a restore can be undone.

const config = loadConfig();
const name = process.argv[2];
const backups = listBackups(config.backupsDir);
if (!name) {
  console.log(backups.length ? "Available backups (newest first):" : "No backups found.");
  for (const b of backups) console.log(`  ${b.name}  ${Math.round(b.size / 1024)} KB  ${b.createdAt}`);
  process.exit(0);
}
const source = path.join(config.backupsDir, path.basename(name));
if (!existsSync(source)) {
  console.error(`Backup ${name} not found in ${config.backupsDir}.`);
  process.exit(1);
}
const check = new Database(source, { readonly: true });
const integrity = check.pragma("integrity_check", { simple: true });
check.close();
if (integrity !== "ok") {
  console.error(`Backup ${name} failed the integrity check: ${String(integrity)}`);
  process.exit(1);
}
if (existsSync(config.dbPath)) {
  const safety = `${config.dbPath}.before-restore`;
  copyFileSync(config.dbPath, safety);
  console.log(`Current database copied to ${safety}.`);
}
for (const suffix of ["-wal", "-shm"]) rmSync(`${config.dbPath}${suffix}`, { force: true });
copyFileSync(source, config.dbPath);
console.log(`Restored ${name}. Start the server again.`);

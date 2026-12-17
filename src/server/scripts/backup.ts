import { loadConfig } from "../config";
import { openDb } from "../db/client";
import { createBackup } from "../services/backup";

// Usage: npm run db:backup
const config = loadConfig();
const db = openDb({ dbPath: config.dbPath, migrationsDir: config.migrationsDir });
createBackup(db, config.backupsDir, config.backupKeep)
  .then((b) => {
    console.log(`Backup written to ${config.backupsDir}/${b.name} (${Math.round(b.size / 1024)} KB).`);
    db.$client.close();
  })
  .catch((err) => {
    console.error("Backup failed:", err);
    process.exit(1);
  });

import type { FastifyInstance } from "fastify";
import { createReadStream } from "node:fs";
import { z } from "zod";
import type { AppContext } from "../app";
import { notFound, params } from "../lib/http";
import { backupPath, createBackup, exportArchive, listBackups } from "../services/backup";

// Backups on the server's disk. The iPad-only version has its own backup files instead.

export function registerBackupRoutes(app: FastifyInstance, { db, config }: AppContext) {
  app.get("/api/backups", async () => ({ backups: listBackups(config.backupsDir), intervalHours: config.backupIntervalHours, keep: config.backupKeep }));

  app.post("/api/backups", async () => createBackup(db, config.backupsDir, config.backupKeep));

  app.get("/api/backups/:name", async (req, reply) => {
    const { name } = params(req, z.object({ name: z.string() }));
    const p = backupPath(config.backupsDir, name);
    if (!p) throw notFound("Backup");
    reply.header("content-disposition", `attachment; filename="${name}"`);
    return reply.type("application/vnd.sqlite3").send(createReadStream(p));
  });

  app.get("/api/export.tar", async (_req, reply) => {
    const { stream, name } = await exportArchive(db, config.backupsDir, config.uploadsDir);
    reply.header("content-disposition", `attachment; filename="${name}"`);
    return reply.type("application/x-tar").send(stream);
  });
}

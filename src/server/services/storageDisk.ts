import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { BlobBackend } from "./storage";

/** Stores uploaded files on the server's disk, under the uploads folder. */
export function diskBackend(uploadsDir: string): BlobBackend {
  mkdirSync(uploadsDir, { recursive: true });
  return {
    async write(id, mime, data) {
      const ext = mime === "application/pdf" ? "pdf" : mime.split("/")[1];
      const abs = path.join(uploadsDir, id.slice(0, 2), `${id}.${ext}`);
      mkdirSync(path.dirname(abs), { recursive: true });
      if (!existsSync(abs)) writeFileSync(abs, data);
      return path.relative(uploadsDir, abs);
    },
    async read(storagePath) {
      const abs = path.join(uploadsDir, storagePath);
      return existsSync(abs) ? readFileSync(abs) : null;
    },
    async remove(storagePath) {
      if (storagePath) rmSync(path.join(uploadsDir, storagePath), { force: true });
    },
  };
}

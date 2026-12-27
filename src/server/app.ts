import Fastify, { type FastifyInstance, type FastifyRequest } from "fastify";
import cookie from "@fastify/cookie";
import multipart from "@fastify/multipart";
import fastifyStatic from "@fastify/static";
import { existsSync } from "node:fs";
import path from "node:path";
import type { AppConfig } from "./config";
import type { Db } from "./db/client";
import { AiService } from "./ai/service";
import { FileStorage, MAX_UPLOAD_BYTES } from "./services/storage";
import { diskBackend } from "./services/storageDisk";
import { setPdfFontLoader } from "./services/pdfExport";
import { readFile } from "node:fs/promises";
import { errorReply } from "./lib/http";
import { validateSession } from "./services/auth";
import { registerAuthRoutes, SESSION_COOKIE } from "./routes/auth";
import { registerCurriculumRoutes } from "./routes/curriculum";
import { registerStudyRoutes } from "./routes/study";
import { registerQuestionRoutes } from "./routes/questions";
import { registerWorkspaceRoutes } from "./routes/workspace";
import { registerBookletRoutes } from "./routes/booklets";
import { registerFlashcardRoutes } from "./routes/flashcards";
import { registerSystemRoutes } from "./routes/system";
import { registerBackupRoutes } from "./routes/backups";

export interface AppContext {
  config: AppConfig;
  db: Db;
  ai: AiService;
  storage: FileStorage;
}

declare module "fastify" {
  interface FastifyRequest {
    user?: { id: string; username: string };
  }
}

/** Mutating API requests must carry this header; plain cross-site form posts cannot set it. */
export const CLIENT_HEADER = "x-ial-client";

export async function buildApp(ctx: AppContext, opts: { logger?: boolean } = {}): Promise<FastifyInstance> {
  const app = Fastify({ logger: opts.logger ?? false, bodyLimit: 40 * 1024 * 1024, trustProxy: true });
  await app.register(cookie);
  await app.register(multipart, { limits: { fileSize: MAX_UPLOAD_BYTES, files: 1, fields: 20 } });

  app.addHook("onRequest", async (req: FastifyRequest, reply) => {
    const url = req.url.split("?")[0];
    if (!url.startsWith("/api/")) return;
    if (req.method !== "GET" && req.method !== "HEAD" && req.headers[CLIENT_HEADER] !== "1") {
      return reply.status(403).send({ error: "Missing client header.", code: "csrf" });
    }
    if (url.startsWith("/api/auth/") || url === "/api/health") return;
    const session = validateSession(ctx.db, req.cookies[SESSION_COOKIE]);
    if (!session) return reply.status(401).send({ error: "Please sign in.", code: "unauthenticated" });
    req.user = { id: session.userId, username: session.username };
  });

  app.setErrorHandler((err, req, reply) => {
    const { status, body } = errorReply(err);
    if (status >= 500) req.log.error(err);
    return reply.status(status).send(body);
  });

  registerAuthRoutes(app, ctx);
  registerCurriculumRoutes(app, ctx);
  registerStudyRoutes(app, ctx);
  registerQuestionRoutes(app, ctx);
  registerWorkspaceRoutes(app, ctx);
  registerBookletRoutes(app, ctx);
  registerFlashcardRoutes(app, ctx);
  registerSystemRoutes(app, ctx);
  registerBackupRoutes(app, ctx);

  // Serve the built client in production (single origin, so cookies and the service worker work).
  const clientDir = ctx.config.clientDir;
  if (existsSync(path.join(clientDir, "index.html"))) {
    await app.register(fastifyStatic, {
      root: clientDir,
      prefix: "/",
      index: ["index.html"],
      setHeaders(res, filePath) {
        // Built assets have content hashes in their names, so browsers can keep them for good.
        // Everything else (index.html, the service worker) is checked on every load.
        if (filePath.includes(`${path.sep}assets${path.sep}`)) res.header("cache-control", "public, max-age=31536000, immutable");
        else res.header("cache-control", "no-cache");
      },
    });
    app.setNotFoundHandler((req, reply) => {
      // Missing API routes and static assets get a 404; any other path is a client-side route.
      if (/^\/(api|assets|pdfjs)\//.test(req.url)) return reply.status(404).send({ error: "Not found", code: "not_found" });
      return reply.type("text/html").sendFile("index.html");
    });
  } else {
    app.setNotFoundHandler((req, reply) => reply.status(404).send({ error: "Not found", code: "not_found" }));
  }
  return app;
}

export function createContext(config: AppConfig, db: Db, ai?: AiService): AppContext {
  setPdfFontLoader(() => readFile(path.resolve(process.cwd(), "assets/fonts/DejaVuSans.ttf")));
  return { config, db, ai: ai ?? new AiService(config, db), storage: new FileStorage(db, diskBackend(config.uploadsDir)) };
}

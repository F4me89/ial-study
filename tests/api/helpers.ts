import { mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import type { FastifyInstance } from "fastify";
import { loadConfig } from "../../src/server/config";
import { openDb, type Db } from "../../src/server/db/client";
import { buildApp, createContext, type AppContext } from "../../src/server/app";
import { AiService, type ApiResponse, type ClaudeClient, type StreamLike } from "../../src/server/ai/service";

// Test harness: a fresh data directory and database per test file, and a fake Claude client
// whose answers the test supplies. No network calls are made.

export interface FakeCall {
  kind: "create" | "stream";
  params: Record<string, unknown>;
}

export type Responder = (params: Record<string, unknown>, call: FakeCall) => ApiResponse | Error;

export class FakeClaude implements ClaudeClient {
  calls: FakeCall[] = [];
  responders: Responder[] = [];
  modelInfo: { id: string; display_name?: string } | Error = { id: "claude-sonnet-5-5", display_name: "Claude Sonnet 5.5" };

  /** Queue the next answer. Structured answers are given as objects and returned as JSON text. */
  next(answer: unknown | Responder, opts: { stopReason?: string; model?: string; category?: string } = {}) {
    if (typeof answer === "function") this.responders.push(answer as Responder);
    else
      this.responders.push(() => ({
        model: opts.model ?? "claude-sonnet-5-5",
        content: [{ type: "text", text: typeof answer === "string" ? answer : JSON.stringify(answer) }],
        stop_reason: opts.stopReason ?? "end_turn",
        stop_details: opts.category ? { category: opts.category } : null,
        usage: { input_tokens: 100, output_tokens: 50 },
      }));
  }

  private take(params: Record<string, unknown>, call: FakeCall): ApiResponse {
    const r = this.responders.shift();
    if (!r) throw new Error("FakeClaude: no response queued");
    const out = r(params, call);
    if (out instanceof Error) throw out;
    return out;
  }

  messages = {
    create: async (params: Record<string, unknown>) => {
      const call: FakeCall = { kind: "create", params };
      this.calls.push(call);
      return this.take(params, call);
    },
    stream: (params: Record<string, unknown>): StreamLike => {
      const call: FakeCall = { kind: "stream", params };
      this.calls.push(call);
      const listeners: ((d: string) => void)[] = [];
      let aborted = false;
      return {
        on: (_event: "text", cb: (d: string) => void) => listeners.push(cb),
        abort: () => {
          aborted = true;
        },
        finalMessage: async () => {
          const res = this.take(params, call);
          if (aborted) throw new Error("aborted");
          for (const b of res.content) if (b.type === "text" && b.text) for (const chunk of b.text.match(/.{1,12}/gs) ?? []) listeners.forEach((l) => l(chunk));
          return res;
        },
      };
    },
  };

  models = {
    retrieve: async (id: string) => {
      if (this.modelInfo instanceof Error) throw this.modelInfo;
      return { ...this.modelInfo, id };
    },
  };
}

export interface TestApp {
  app: FastifyInstance;
  ctx: AppContext;
  db: Db;
  fake: FakeClaude;
  cookie: string;
  dir: string;
  req: <T = any>(method: string, url: string, payload?: unknown, headers?: Record<string, string>) => Promise<{ status: number; body: T; raw: string; headers: Record<string, unknown> }>;
  close: () => Promise<void>;
}

/** IAL_TARGET=local runs the same tests against the iPad-only version's in-page server. */
export const LOCAL = process.env.IAL_TARGET === "local";

export async function makeTestApp(opts: { ai?: boolean } = {}): Promise<TestApp> {
  if (LOCAL) return makeLocalTestApp(opts);
  const dir = mkdtempSync(path.join(os.tmpdir(), "ial-test-"));
  const config = loadConfig({ dataDir: dir, anthropicApiKey: opts.ai === false ? null : "test-key", backupIntervalHours: 0 });
  // loadConfig derives paths from dataDir only when not overridden.
  config.dbPath = path.join(dir, "ial.sqlite");
  config.uploadsDir = path.join(dir, "uploads");
  config.backupsDir = path.join(dir, "backups");
  config.clientDir = path.join(dir, "no-client");
  const db = openDb({ dbPath: config.dbPath, migrationsDir: config.migrationsDir });
  const fake = new FakeClaude();
  const ai = new AiService(config, db, opts.ai === false ? null : fake);
  const ctx = createContext(config, db, ai);
  const app = await buildApp(ctx);
  await app.ready();

  const setup = await app.inject({ method: "POST", url: "/api/auth/setup", payload: { username: "student", password: "correct horse" }, headers: { "x-ial-client": "1" } });
  const setCookie = setup.headers["set-cookie"];
  const cookie = String(Array.isArray(setCookie) ? setCookie[0] : setCookie).split(";")[0];

  const req: TestApp["req"] = async (method, url, payload, headers = {}) => {
    const res = await app.inject({
      method: method as "GET",
      url,
      payload: payload as never,
      headers: { cookie, "x-ial-client": "1", ...headers },
    });
    let body: unknown = null;
    try {
      body = res.json();
    } catch {
      body = null;
    }
    return { status: res.statusCode, body: body as never, raw: res.body, headers: res.headers };
  };

  return {
    app,
    ctx,
    db,
    fake,
    cookie,
    dir,
    req,
    close: async () => {
      await app.close();
      db.$client.close();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

/** Parses an SSE body into events. */
export function parseSse(raw: string): { event: string; data: any }[] {
  return raw
    .split("\n\n")
    .filter((b) => b.startsWith("event:"))
    .map((block) => {
      const event = /event: (.*)/.exec(block)?.[1] ?? "";
      const data = /data: (.*)/.exec(block)?.[1] ?? "null";
      return { event, data: JSON.parse(data) };
    });
}

/** Builds a multipart body for uploads. */
export function multipart(fields: Record<string, string>, file: { name: string; type: string; data: Buffer }) {
  const boundary = `----ialtest${Math.random().toString(16).slice(2)}`;
  const parts: Buffer[] = [];
  for (const [k, v] of Object.entries(fields)) {
    parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`));
  }
  parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${file.name}"\r\nContent-Type: ${file.type}\r\n\r\n`));
  parts.push(file.data, Buffer.from(`\r\n--${boundary}--\r\n`));
  return { payload: Buffer.concat(parts), headers: { "content-type": `multipart/form-data; boundary=${boundary}` } };
}

/** A tiny valid PNG (1x1 pixel). */
export const PNG_1PX = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==", "base64");

interface InjectOptions {
  method: string;
  url: string;
  payload?: unknown;
  headers?: Record<string, string>;
}

/** The same test interface over the iPad-only version's in-page server, with storage in memory. */
async function makeLocalTestApp(opts: { ai?: boolean }): Promise<TestApp> {
  const { startLocalServer } = await import("../../src/local/server");
  const { memoryKv, memoryPersistence } = await import("../../src/local/memory");
  const { readFile } = await import("node:fs/promises");
  const fake = new FakeClaude();
  const kv = memoryKv();
  if (opts.ai !== false) kv.setItem("ial.local.ai", JSON.stringify({ apiKey: "sk-ant-test" }));
  const server = await startLocalServer({
    persistence: memoryPersistence(),
    kv,
    aiClient: opts.ai === false ? null : (fake as never),
    fontLoader: () => readFile(path.resolve("assets/fonts/DejaVuSans.ttf")),
    // The Pearson catalogue has its own tests; these start from an empty question bank.
    catalogue: false,
  });
  const inject = async ({ method, url, payload, headers = {} }: InjectOptions) => {
    let body: BodyInit | undefined;
    const h = new Headers(headers);
    if (payload !== undefined && method !== "GET") {
      if (Buffer.isBuffer(payload)) body = new Uint8Array(payload);
      else {
        body = JSON.stringify(payload);
        if (!h.has("content-type")) h.set("content-type", "application/json");
      }
    }
    const res = await server.handle(new Request(`http://local${url}`, { method, headers: h, body }));
    const raw = Buffer.from(await res.arrayBuffer());
    return {
      statusCode: res.status,
      headers: Object.fromEntries(res.headers) as Record<string, string>,
      rawPayload: raw,
      body: raw.toString("utf8"),
      json: () => JSON.parse(raw.toString("utf8")),
    };
  };
  const req: TestApp["req"] = async (method, url, payload, headers = {}) => {
    const res = await inject({ method, url, payload, headers: { "x-ial-client": "1", ...headers } });
    let body: unknown = null;
    try {
      body = res.json();
    } catch {
      body = null;
    }
    return { status: res.statusCode, body: body as never, raw: res.body, headers: res.headers };
  };
  return {
    app: { inject } as unknown as FastifyInstance,
    ctx: server.ctx,
    db: server.ctx.db,
    fake,
    cookie: "",
    dir: "",
    req,
    close: async () => server.close(),
  };
}

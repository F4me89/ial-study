import { errorReply } from "../server/lib/http";

// The part of Fastify's interface the route files use, implemented over the browser's Request
// and Response. The route files register on this exactly as they do on the server, and the
// page's fetch calls to /api/ are answered here instead of going over the network.

type Handler = (req: LocalRequest, reply: LocalReply) => unknown;

interface Route {
  method: string;
  parts: string[];
  handler: Handler;
}

interface UploadedFile {
  filename: string;
  mimetype: string;
  fields: Record<string, { value: string }>;
  toBuffer(): Promise<Buffer>;
}

export interface LocalRequest {
  method: string;
  url: string;
  params: Record<string, string>;
  query: Record<string, string>;
  body: unknown;
  headers: Record<string, string>;
  cookies: Record<string, string>;
  ip: string;
  raw: { on(event: "close", cb: () => void): void };
  log: { error: (e: unknown) => void; info: (m: unknown) => void; warn: (m: unknown) => void };
  file(): Promise<UploadedFile | undefined>;
}

class LocalReply {
  statusCode = 200;
  headers = new Headers();
  payload: unknown = undefined;
  sent = false;
  hijacked = false;
  private stream: ReadableStreamDefaultController<Uint8Array> | null = null;
  private encoder = new TextEncoder();
  streamResponse: Response | null = null;
  onStreamStart: (() => void) | null = null;

  status(code: number) {
    this.statusCode = code;
    return this;
  }
  code(code: number) {
    return this.status(code);
  }
  header(name: string, value: string) {
    this.headers.set(name, value);
    return this;
  }
  type(mime: string) {
    return this.header("content-type", mime);
  }
  send(payload?: unknown) {
    this.payload = payload;
    this.sent = true;
    return this;
  }
  setCookie() {
    return this;
  }
  clearCookie() {
    return this;
  }
  hijack() {
    this.hijacked = true;
  }

  /** A Node-style response for handlers that stream (the tutor's server-sent events). */
  get raw() {
    const self = this;
    return {
      writableEnded: false,
      writeHead(status: number, headers: Record<string, string>) {
        const body = new ReadableStream<Uint8Array>({
          start(controller) {
            self.stream = controller;
          },
        });
        self.streamResponse = new Response(body, { status, headers });
        self.onStreamStart?.();
      },
      write(chunk: string) {
        if (!this.writableEnded) self.stream?.enqueue(self.encoder.encode(chunk));
        return true;
      },
      end() {
        if (this.writableEnded) return;
        this.writableEnded = true;
        try {
          self.stream?.close();
        } catch {
          // the reader has gone
        }
      },
    };
  }
}

export type { LocalReply };

const noisy = { error: (e: unknown) => console.error(e), info: () => {}, warn: (m: unknown) => console.warn(m) };

function toResponse(reply: LocalReply, value: unknown): Response {
  const payload = reply.sent ? reply.payload : value;
  const headers = reply.headers;
  if (payload instanceof Uint8Array || payload instanceof ArrayBuffer) {
    const bytes = payload instanceof ArrayBuffer ? new Uint8Array(payload) : payload;
    return new Response(bytes as BodyInit, { status: reply.statusCode, headers });
  }
  if (payload === undefined || payload === null) return new Response(null, { status: reply.statusCode === 200 ? 204 : reply.statusCode, headers });
  if (typeof payload === "string" && headers.get("content-type")) return new Response(payload, { status: reply.statusCode, headers });
  headers.set("content-type", "application/json; charset=utf-8");
  return new Response(JSON.stringify(payload), { status: reply.statusCode, headers });
}

export class LocalApp {
  private routes: Route[] = [];
  readonly log = noisy;

  private add(method: string, path: string, handler: Handler) {
    this.routes.push({ method, parts: path.split("/").filter(Boolean), handler });
  }
  get(path: string, handler: Handler) {
    this.add("GET", path, handler);
  }
  post(path: string, handler: Handler) {
    this.add("POST", path, handler);
  }
  patch(path: string, handler: Handler) {
    this.add("PATCH", path, handler);
  }
  put(path: string, handler: Handler) {
    this.add("PUT", path, handler);
  }
  delete(path: string, handler: Handler) {
    this.add("DELETE", path, handler);
  }

  private match(method: string, pathname: string): { route: Route; params: Record<string, string> } | null {
    const parts = pathname.split("/").filter(Boolean).map(decodeURIComponent);
    for (const route of this.routes) {
      if (route.method !== method || route.parts.length !== parts.length) continue;
      const params: Record<string, string> = {};
      let ok = true;
      for (let i = 0; i < parts.length; i++) {
        const p = route.parts[i];
        if (p.startsWith(":")) params[p.slice(1)] = parts[i];
        else if (p !== parts[i]) {
          ok = false;
          break;
        }
      }
      if (ok) return { route, params };
    }
    return null;
  }

  async handle(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const method = request.method.toUpperCase() === "HEAD" ? "GET" : request.method.toUpperCase();
    const found = this.match(method, url.pathname);
    if (!found) return Response.json({ error: "Not found", code: "not_found" }, { status: 404 });

    const contentType = request.headers.get("content-type") ?? "";
    let body: unknown = undefined;
    let form: FormData | null = null;
    if (method !== "GET") {
      if (contentType.includes("multipart/form-data")) form = await request.formData();
      else {
        const text = await request.text();
        if (text) {
          try {
            body = JSON.parse(text);
          } catch {
            return Response.json({ error: "Invalid JSON body.", code: "bad_request" }, { status: 400 });
          }
        }
      }
    }
    const req: LocalRequest = {
      method,
      url: url.pathname + url.search,
      params: found.params,
      query: Object.fromEntries(url.searchParams),
      body,
      headers: Object.fromEntries(request.headers),
      cookies: {},
      ip: "local",
      raw: { on: (_e, cb) => request.signal.addEventListener("abort", cb) },
      log: noisy,
      async file() {
        if (!form) return undefined;
        let file: File | null = null;
        const fields: Record<string, { value: string }> = {};
        for (const [k, v] of form.entries()) {
          if (typeof v === "string") fields[k] = { value: v };
          else if (!file) file = v;
        }
        if (!file) return undefined;
        const f = file;
        return { filename: f.name, mimetype: f.type || "application/octet-stream", fields, toBuffer: async () => Buffer.from(await f.arrayBuffer()) };
      },
    };
    const reply = new LocalReply();
    const streamStarted = new Promise<void>((resolve) => (reply.onStreamStart = resolve));
    const run = (async () => {
      try {
        const value = await found.route.handler(req, reply);
        return reply.hijacked ? null : toResponse(reply, value);
      } catch (err) {
        const { status, body: errBody } = errorReply(err);
        if (status >= 500) console.error(err);
        if (reply.streamResponse) return null;
        return Response.json(errBody, { status });
      }
    })();
    // A streaming handler answers as soon as it starts writing; others when they finish.
    const first = await Promise.race([run, streamStarted.then(() => null)]);
    if (first) return first;
    if (reply.streamResponse) return reply.streamResponse;
    const done = await run;
    return done ?? reply.streamResponse ?? new Response(null, { status: 204 });
  }
}

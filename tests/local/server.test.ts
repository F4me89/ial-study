import { afterEach, describe, expect, it, vi } from "vitest";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { startLocalServer } from "../../src/local/server";
import { memoryKv, memoryPersistence } from "../../src/local/memory";
import { readBackup } from "../../src/local/backup";
import { TOPICAL_BASE, pairedSet, topicalStandIn } from "../fixtures/topical.mjs";

const fontLoader = () => readFile(path.resolve("assets/fonts/DejaVuSans.ttf"));
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==", "base64");

function call(server: Awaited<ReturnType<typeof startLocalServer>>, method: string, url: string, body?: unknown) {
  return server.handle(new Request(`http://local${url}`, { method, headers: body ? { "content-type": "application/json", "x-ial-client": "1" } : { "x-ial-client": "1" }, body: body ? JSON.stringify(body) : undefined }));
}

describe("Pearson relay setting", () => {
  afterEach(() => vi.unstubAllGlobals());
  const RELAY = "https://ial-relay.student.workers.dev";
  const pdf = () => new Response("%PDF-1.4 test", { headers: { "content-type": "application/pdf" } });

  async function start(fetchStub: (url: string) => Promise<Response>) {
    const asked: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      asked.push(String(url));
      return fetchStub(String(url));
    });
    const kv = memoryKv();
    const server = await startLocalServer({ persistence: memoryPersistence(), kv, fontLoader });
    const listed = (await (await call(server, "GET", "/api/resources?unitId=WBI11")).json()) as any[];
    const id = listed.find((r) => r.kind === "question_paper" && r.catalogueKey).fileId as string;
    return { server, kv, asked, id };
  }

  it("saves a relay only after it returns a Pearson file, and then downloads through it", async () => {
    const { server, asked, id } = await start(async (url) => {
      if (url.startsWith(RELAY)) return pdf();
      throw new TypeError("Load failed");
    });
    const saved = await call(server, "PATCH", "/api/local/relay", { url: "ial-relay.student.workers.dev/some/page?x=1" });
    expect(saved.status).toBe(200);
    expect(await saved.json()).toEqual({ pearsonRelay: RELAY });
    expect(asked[0]).toMatch(/^https:\/\/ial-relay\.student\.workers\.dev\/content\/dam\/pdf\/International.*\.pdf$/);
    expect(((await (await call(server, "GET", "/api/local/state")).json()) as any).pearsonRelay).toBe(RELAY);
    asked.length = 0;
    expect((await call(server, "POST", `/api/files/${id}/download`)).status).toBe(200);
    expect(asked).toHaveLength(1);
    expect(asked[0]!.startsWith(`${RELAY}/content/dam/pdf/`)).toBe(true);
    await call(server, "PATCH", "/api/local/relay", { url: null });
    expect(((await (await call(server, "GET", "/api/local/state")).json()) as any).pearsonRelay).toBeNull();
    server.close();
  });

  it("refuses addresses that do not work and says why", async () => {
    let reply: () => Promise<Response> = async () => {
      throw new TypeError("Load failed");
    };
    const { server, kv } = await start(() => reply());
    const attempt = async (url: string) => {
      const res = await call(server, "PATCH", "/api/local/relay", { url });
      expect(res.status).toBe(400);
      return JSON.stringify(await res.json());
    };
    expect(await attempt("http://x.workers.dev")).toMatch(/must start with https/);
    expect(await attempt("https://dash.cloudflare.com/abc")).toMatch(/Cloudflare dashboard/);
    expect(await attempt("https://qualifications.pearson.com")).toMatch(/Pearson's website/);
    expect(await attempt(RELAY)).toMatch(/can take a few minutes to start/);
    reply = async () => new Response("<html>", { headers: { "content-type": "text/html" } });
    expect(await attempt(RELAY)).toMatch(/not a PDF/);
    reply = async () => new Response("Pearson answered with status 403.", { status: 403, headers: { "content-type": "text/plain" } });
    expect(await attempt(RELAY)).toMatch(/status 403\).*It said: Pearson answered with status 403/);
    expect(kv.getItem("ial.local.relay")).toBeNull();
    server.close();
  });

  it("falls back to Pearson when the relay is down, and names the relay when both fail", async () => {
    let direct = true;
    const { server, kv, id } = await start(async (url) => {
      if (!url.startsWith(RELAY) && direct) return pdf();
      throw new TypeError("Load failed");
    });
    kv.setItem("ial.local.relay", RELAY);
    expect((await call(server, "POST", `/api/files/${id}/download`)).status).toBe(200);
    direct = false;
    const other = ((await (await call(server, "GET", "/api/resources?unitId=WBI12")).json()) as any[]).find((r) => r.kind === "question_paper" && r.catalogueKey).fileId;
    const failed = await call(server, "POST", `/api/files/${other}/download`);
    expect(failed.status).toBe(502);
    expect(JSON.stringify(await failed.json())).toMatch(/Your Pearson relay did not answer/);
    server.close();
  });
});

describe("iPad-only server", () => {
  it("opens with no sign-in and saves a change before answering", async () => {
    const persistence = memoryPersistence();
    const kv = memoryKv();
    const server = await startLocalServer({ persistence, kv, fontLoader, catalogue: false });
    expect(await (await call(server, "GET", "/api/auth/state")).json()).toMatchObject({ needsSetup: false, user: { username: "Student" } });
    const before = persistence.saves;
    const res = await call(server, "PATCH", "/api/units/WFM02", { status: "included" });
    expect(res.status).toBe(200);
    expect(persistence.saves).toBe(before + 1);
    server.close();

    // A fresh start on the same storage sees the change.
    const again = await startLocalServer({ persistence, kv, fontLoader, catalogue: false });
    const units = (await (await call(again, "GET", "/api/curriculum")).json()) as any;
    const fm = units.subjects.flatMap((s: any) => s.units).find((u: any) => u.id === "WFM02");
    expect(fm.status).toBe("included");
    again.close();
  });

  it("says so when the iPad did not store a change, and stores it later", async () => {
    const persistence = memoryPersistence();
    const server = await startLocalServer({ persistence, kv: memoryKv(), fontLoader, catalogue: false });
    const works = persistence.saveDb;
    const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
    persistence.saveDb = async () => Promise.reject(new DOMException("full", "QuotaExceededError"));
    const full = await call(server, "PATCH", "/api/units/WFM02", { status: "included" });
    expect(full.status).toBe(507);
    expect(await full.json()).toMatchObject({ code: "storage", error: expect.stringContaining("storage is full") });
    persistence.saveDb = async () => Promise.reject(new DOMException("server lost", "UnknownError"));
    expect(await (await call(server, "PATCH", "/api/units/WFM02", { status: "included" })).json()).toMatchObject({ error: expect.stringContaining("UnknownError: server lost") });
    persistence.saveDb = works;
    const before = persistence.saves;
    expect((await call(server, "PATCH", "/api/units/WFM02", { status: "included" })).status).toBe(200);
    expect(persistence.saves).toBe(before + 1);
    quiet.mockRestore();
    server.close();
  });

  it("keeps the API key on the device, out of the database, and checks its form", async () => {
    const kv = memoryKv();
    const server = await startLocalServer({ persistence: memoryPersistence(), kv, fontLoader, catalogue: false });
    let status = (await (await call(server, "GET", "/api/ai/status")).json()) as any;
    expect(status.configured).toBe(false);
    expect(status.message).toMatch(/Add your Anthropic API key in Settings/);
    const bad = await call(server, "PATCH", "/api/local/ai", { apiKey: "hello" });
    expect(bad.status).toBe(400);
    status = await (await call(server, "PATCH", "/api/local/ai", { apiKey: "sk-ant-api03-abcd1234", model: "claude-sonnet-5-5" })).json();
    expect(status.configured).toBe(true);
    expect(JSON.parse(kv.getItem("ial.local.ai")!).apiKey).toBe("sk-ant-api03-abcd1234");
    const state = (await (await call(server, "GET", "/api/local/state")).json()) as any;
    expect(state).toMatchObject({ keySaved: true, keyEnding: "1234", model: "claude-sonnet-5-5" });
    const backup = await server.exportBackup();
    const contents = readBackup(new Uint8Array(await backup.blob.arrayBuffer()));
    expect(Buffer.from(contents.db).includes(Buffer.from("sk-ant-api03"))).toBe(false);
    expect(status.markingModel).toBeNull();
    status = await (await call(server, "PATCH", "/api/local/ai", { markingModel: "claude-opus-5-6" })).json();
    expect(status).toMatchObject({ model: "claude-sonnet-5-5", markingModel: "claude-opus-5-6" });
    expect(server.ctx.ai.modelFor("marking")).toBe("claude-opus-5-6");
    expect(server.ctx.ai.modelFor("tutor")).toBe("claude-sonnet-5-5");
    expect(JSON.parse(kv.getItem("ial.local.ai")!).markingModel).toBe("claude-opus-5-6");
    status = await (await call(server, "PATCH", "/api/local/ai", { markingModel: null })).json();
    expect(status.markingModel).toBeNull();
    status = await (await call(server, "PATCH", "/api/local/ai", { tutorModel: "claude-haiku-5-5" })).json();
    expect(status).toMatchObject({ model: "claude-sonnet-5-5", tutorModel: "claude-haiku-5-5", markingModel: null });
    expect([server.ctx.ai.modelFor("tutor"), server.ctx.ai.modelFor("marking")]).toEqual(["claude-haiku-5-5", "claude-sonnet-5-5"]);
    expect(JSON.parse(kv.getItem("ial.local.ai")!).tutorModel).toBe("claude-haiku-5-5");
    status = await (await call(server, "PATCH", "/api/local/ai", { tutorModel: null })).json();
    expect(status.tutorModel).toBeNull();
    status = await (await call(server, "PATCH", "/api/local/ai", { apiKey: null })).json();
    expect(status.configured).toBe(false);
    server.close();
  });

  it("backs up everything to one file and restores it on another device", async () => {
    const server = await startLocalServer({ persistence: memoryPersistence(), kv: memoryKv(), fontLoader, catalogue: false });
    const form = new FormData();
    form.append("file", new Blob([PNG], { type: "image/png" }), "page.png");
    const up = await server.handle(new Request("http://local/api/files", { method: "POST", headers: { "x-ial-client": "1" }, body: form }));
    expect(up.status).toBe(200);
    const fileId = ((await up.json()) as any).id;
    await call(server, "PATCH", "/api/units/WFM03", { status: "excluded" });
    const { blob, name, createdAt } = await server.exportBackup();
    expect(name).toMatch(/^IAL-Study-backup-\d{4}-\d{2}-\d{2}\.tar$/);
    const before = (await (await call(server, "GET", "/api/local/state")).json()) as any;
    expect(before.lastBackupAt).toBeNull();
    server.markBackedUp(createdAt);
    const state = (await (await call(server, "GET", "/api/local/state")).json()) as any;
    expect(state.lastBackupAt).toBe(createdAt);
    server.close();

    const other = memoryPersistence();
    const fresh = await startLocalServer({ persistence: other, kv: memoryKv(), fontLoader, catalogue: false });
    await fresh.restoreBackup(new Uint8Array(await blob.arrayBuffer()));
    fresh.close();
    const restored = await startLocalServer({ persistence: other, kv: memoryKv(), fontLoader, catalogue: false });
    const file = await call(restored, "GET", `/api/files/${fileId}`);
    expect(file.status).toBe(200);
    expect(Buffer.from(await file.arrayBuffer()).equals(PNG)).toBe(true);
    const units = (await (await call(restored, "GET", "/api/curriculum")).json()) as any;
    expect(units.subjects.flatMap((s: any) => s.units).find((u: any) => u.id === "WFM03").status).toBe("excluded");
    restored.close();
  });

  it("refuses a file that is not a backup and changes nothing", async () => {
    const persistence = memoryPersistence();
    const server = await startLocalServer({ persistence, kv: memoryKv(), fontLoader, catalogue: false });
    await expect(server.restoreBackup(new TextEncoder().encode("not a backup at all"))).rejects.toThrow(/not an IAL Study backup/);
    expect(await persistence.loadDb()).not.toBeNull();
    server.close();
  });

  it("streams the tutor's reply as server-sent events", async () => {
    const { FakeClaude } = await import("../api/helpers");
    const fake = new FakeClaude();
    const server = await startLocalServer({ persistence: memoryPersistence(), kv: memoryKv(), fontLoader, aiClient: fake as never, catalogue: false });
    const conv = (await (await call(server, "POST", "/api/tutor/conversations", { unitId: "WMA11" })).json()) as any;
    fake.next("Start by sketching the curve.");
    const res = await call(server, "POST", `/api/tutor/conversations/${conv.id}/messages`, { text: "How do I find the turning point?", clientId: "client-123456", context: { screen: "Topic page" } });
    expect(res.headers.get("content-type")).toMatch(/text\/event-stream/);
    const text = await res.text();
    expect(text).toContain("event: delta");
    expect(text).toContain("event: done");
    server.close();
  });
});

describe("a backup with a set of questions by topic", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("holds the marks and not the site's PDFs, which download again on the other device", async () => {
    const NAME = "physics-5-thermal-energy-set-2";
    const set = pairedSet(NAME);
    const asked: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      asked.push(String(url));
      const pdf = await topicalStandIn(String(url));
      return pdf ? new Response(new Uint8Array(pdf), { headers: { "content-type": "application/pdf" } }) : new Response("", { status: 404 });
    });
    const get = async (server: Awaited<ReturnType<typeof startLocalServer>>) => (await (await call(server, "GET", `/api/booklet?file=${NAME}`)).json()) as any;

    const server = await startLocalServer({ persistence: memoryPersistence(), kv: memoryKv(), fontLoader, catalogue: false });
    expect((await call(server, "POST", "/api/booklet/download", { file: NAME })).status).toBe(200);
    expect(asked.sort()).toEqual([set.paper, set.scheme].map((p) => TOPICAL_BASE + p.path).sort());
    const opened = await get(server);
    const answer = { questionId: opened.questions[1].id, pageIds: [], imageFileIds: [], selfMark: "right" };
    expect((await call(server, "POST", `/api/documents/${opened.documentId}/answers`, answer)).status).toBe(200);
    const bytes = new Uint8Array(await (await server.exportBackup()).blob.arrayBuffer());
    server.close();
    expect(readBackup(bytes).files).toEqual([]);
    for (const p of [set.paper, set.scheme]) expect(Buffer.from(bytes).includes((await topicalStandIn(TOPICAL_BASE + p.path))!.subarray(0, 400))).toBe(false);

    const other = memoryPersistence();
    const fresh = await startLocalServer({ persistence: other, kv: memoryKv(), fontLoader, catalogue: false });
    await fresh.restoreBackup(bytes);
    fresh.close();
    const restored = await startLocalServer({ persistence: other, kv: memoryKv(), fontLoader, catalogue: false });
    const before = await get(restored);
    expect(before).toMatchObject({ stored: false, documentId: opened.documentId });
    expect(before.questions[1].latest).toMatchObject({ selfMark: "right" });
    asked.length = 0;
    expect((await call(restored, "POST", "/api/booklet/download", { file: NAME })).status).toBe(200);
    expect(asked).toHaveLength(2);
    expect(await get(restored)).toMatchObject({ stored: true, ready: true, changed: false });
    restored.close();
  });
});

describe("saving to the device", () => {
  it("tries again when a save fails, so nothing is lost silently", async () => {
    const persistence = memoryPersistence();
    const server = await startLocalServer({ persistence, kv: memoryKv(), fontLoader, catalogue: false });
    const real = persistence.saveDb;
    let fail = true;
    let saved = 0;
    persistence.saveDb = async (bytes: Uint8Array) => {
      if (fail) throw new Error("Storage is full");
      saved++;
      return real(bytes);
    };
    await call(server, "POST", "/api/documents", { kind: "notebook", title: "Rough work" }).catch(() => undefined);
    await expect(server.save()).rejects.toThrow("Storage is full");
    fail = false;
    await server.save();
    expect(saved).toBe(1);
    server.close();
  });
});

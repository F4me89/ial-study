import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { startLocalServer } from "../../src/local/server";
import { memoryKv, memoryPersistence } from "../../src/local/memory";
import { readBackup } from "../../src/local/backup";

const fontLoader = () => readFile(path.resolve("assets/fonts/DejaVuSans.ttf"));
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==", "base64");

function call(server: Awaited<ReturnType<typeof startLocalServer>>, method: string, url: string, body?: unknown) {
  return server.handle(new Request(`http://local${url}`, { method, headers: body ? { "content-type": "application/json", "x-ial-client": "1" } : { "x-ial-client": "1" }, body: body ? JSON.stringify(body) : undefined }));
}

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

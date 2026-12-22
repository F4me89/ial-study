import { afterEach, describe, expect, it, vi } from "vitest";
// @ts-expect-error The relay is plain JavaScript so Cloudflare can run it as it is.
import relay from "../../relay/src/index.js";
import catalogue from "../../src/shared/pearson/catalogue.json";

const APP = "https://f4me89.github.io";
const PAPER = "/content/dam/pdf/International-Advanced-Level/Biology/2018/Exam-materials/wbi11-01-que-20251011.pdf";
const ask = (path: string, headers: Record<string, string> = { origin: APP }): Promise<Response> => relay.fetch(new Request(`https://r.workers.dev${path}`, { headers }), {});

describe("Pearson relay", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("passes a paper on without the iPad's headers", async () => {
    const upstream = vi.fn(async (_url: string, _init: RequestInit) => new Response("%PDF-1.4", { headers: { "content-type": "application/pdf" } }));
    vi.stubGlobal("fetch", upstream);
    const res = await ask(PAPER, { origin: APP, priority: "u=3, i", "cache-control": "no-cache" });
    expect(res.status).toBe(200);
    expect(res.headers.get("access-control-allow-origin")).toBe(APP);
    expect(await res.text()).toBe("%PDF-1.4");
    const [url, init] = upstream.mock.calls[0]!;
    expect(url).toBe(`https://qualifications.pearson.com${PAPER}`);
    expect(Object.keys(init.headers as object).sort()).toEqual(["accept", "user-agent"]);
  });

  it("refuses other sites, other files and Pearson's login redirects", async () => {
    const upstream = vi.fn(async () => new Response(null, { status: 302, headers: { location: "https://login.example" } }));
    vi.stubGlobal("fetch", upstream);
    const other = await ask(PAPER, { origin: "https://example.com" });
    expect(other.status).toBe(403);
    expect(other.headers.get("access-control-allow-origin")).toBeNull();
    expect((await ask("/content/dam/other/x.pdf")).status).toBe(404);
    expect((await ask("/content/dam/pdf/International-Advanced-Level/../../../x.pdf")).status).toBe(404);
    expect(upstream).not.toHaveBeenCalled();
    expect((await ask(PAPER)).status).toBe(404);
  });

  it("covers every file in the catalogue", async () => {
    vi.stubGlobal("fetch", async () => new Response("%PDF-"));
    const paths = [...JSON.stringify(catalogue).matchAll(/"path":"(\/content[^"]+)"/g)].map((m) => m[1]!);
    expect(paths.length).toBeGreaterThan(1900);
    for (const p of paths) expect((await ask(p)).status, p).toBe(200);
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
// @ts-expect-error The relay is plain JavaScript so Cloudflare can run it as it is.
import relay from "../../relay/src/index.js";
import catalogue from "../../src/shared/pearson/catalogue.json";
import { MAD_BOOKLETS, madBookletUrl } from "@shared/madasmaths";
import { PMT_HOST } from "@shared/topical/sets";
import { relayFetcher, viaRelay } from "../../src/server/services/storage";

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

  it("fetches every MadAsMaths booklet the app lists, and nothing else from that site", async () => {
    const upstream = vi.fn(async (_url: string, _init: RequestInit) => new Response("%PDF-"));
    vi.stubGlobal("fetch", upstream);
    for (const b of MAD_BOOKLETS) {
      const url = madBookletUrl(b);
      const path = viaRelay("", url);
      expect(path).toMatch(/^\/madasmaths\/archive\//);
      expect((await ask(path)).status, path).toBe(200);
      expect(upstream.mock.lastCall![0]).toBe(url);
      expect(Object.keys(upstream.mock.lastCall![1].headers as object).sort()).toEqual(["accept", "user-agent"]);
    }
    upstream.mockClear();
    for (const p of ["/madasmaths/", "/madasmaths/archive/other/x.pdf", "/madasmaths/archive/maths_booklets/x.html", "/madasmaths/archive/maths_booklets/%2e%2e/x.pdf", "/madasmaths/archive/maths_booklets/a%2Fb.pdf", "/archive/maths_booklets/basic_topics/various/surds.pdf"])
      expect((await ask(p)).status, p).toBe(404);
    expect((await ask(viaRelay("", madBookletUrl(MAD_BOOKLETS[0]!)), { origin: "https://example.com" })).status).toBe(403);
    expect(upstream).not.toHaveBeenCalled();
  });
});

describe("downloads with a relay saved", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("asks the relay for Pearson and MadAsMaths, and Physics & Maths Tutor directly", async () => {
    const upstream = vi.fn(async (_url: string) => new Response("%PDF-"));
    vi.stubGlobal("fetch", upstream);
    const download = relayFetcher(() => "https://r.workers.dev");
    const asked = async (url: string) => {
      upstream.mockClear();
      expect((await download(url)).ok).toBe(true);
      return upstream.mock.calls.map((c) => c[0]);
    };
    expect(await asked(`https://qualifications.pearson.com${PAPER}`)).toEqual([`https://r.workers.dev${PAPER}`]);
    expect((await asked(madBookletUrl(MAD_BOOKLETS[0]!)))[0]).toMatch(/^https:\/\/r\.workers\.dev\/madasmaths\//);
    // The relay does not know that site, and does not need to: the site lets the app read its files.
    const set = `https://${PMT_HOST}/download/Physics/A-level/Example.pdf`;
    expect(await asked(set)).toEqual([set]);
    expect((await ask(new URL(set).pathname)).status).toBe(404);
  });
});

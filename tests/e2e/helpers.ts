import { test as base, expect, type Locator, type Page } from "@playwright/test";
import { MAD_BASE, sampleBooklet } from "../fixtures/booklet.mjs";
import { PEARSON_BASE, standInFor } from "../fixtures/pearsonStandIns.mjs";
import { TOPICAL_BASE, topicalStandIn } from "../fixtures/topical.mjs";

export { expect };

/** True when the tests run against the iPad-only build, where the app's server is inside the page. */
export const LOCAL_TARGET = process.env.IAL_TARGET === "local";

export interface ErrorLog {
  list: string[];
  /** Ignore browser errors that match, such as failed requests while the test is offline on purpose. */
  allow(pattern: RegExp): void;
}

// Every test fails if the page logs an error, throws, or gets a server error, unless the test
// says that error is expected.
export const test = base.extend<{ errors: ErrorLog; subject: string }>({
  // The subject the app starts in, as if the student had chosen it before. "" means none yet.
  subject: ["mathematics", { option: true }],
  page: async ({ page, subject }, use) => {
    await page.addInitScript((id) => {
      try {
        if (id && !localStorage.getItem("ui.subjectId")) localStorage.setItem("ui.subjectId", id);
      } catch {
        // about:blank has no storage
      }
    }, subject);
    await use(page);
  },
  errors: [
    async ({ page }, use) => {
      const list: string[] = [];
      const allowed: RegExp[] = [];
      const push = (msg: string) => {
        if (!allowed.some((re) => re.test(msg))) list.push(msg);
      };
      page.on("console", (m) => {
        if (m.type() === "error") push(`[console] ${m.text()}`);
      });
      page.on("pageerror", (e) => push(`[pageerror] ${e.message}`));
      page.on("response", (r) => {
        if (r.status() >= 500) push(`[http ${r.status()}] ${r.request().method()} ${r.url()}`);
      });
      await use({ list, allow: (re) => allowed.push(re) });
      expect(list, "errors in the browser").toEqual([]);
    },
    { auto: true },
  ],
});

/**
 * Same-origin API call. Against the server build this uses the page context's session cookie. In the
 * iPad-only build the API exists only inside the page, so the call is made from the page itself.
 */
export async function api<T = any>(page: Page, method: string, path: string, data?: unknown): Promise<T> {
  if (LOCAL_TARGET) {
    if (page.url() === "about:blank") await page.goto("/");
    await page.locator('html[data-local-server="ready"]').waitFor({ state: "attached" });
    const res = await page.evaluate(
      async ([method, path, data]) => {
        const r = await fetch(path as string, { method: method as string, headers: { "x-ial-client": "1", ...(data === undefined ? {} : { "content-type": "application/json" }) }, body: data === undefined ? undefined : JSON.stringify(data) });
        return { ok: r.ok, status: r.status, text: await r.text() };
      },
      [method, path, data] as const,
    );
    expect(res.ok, `${method} ${path} -> ${res.status} ${res.text}`).toBe(true);
    return JSON.parse(res.text) as T;
  }
  const res = await page.request.fetch(path, { method, headers: { "x-ial-client": "1" }, data: data as never });
  expect(res.ok(), `${method} ${path} -> ${res.status()} ${await res.text().catch(() => "")}`).toBe(true);
  return (await res.json()) as T;
}

/**
 * Pearson's PDFs are replaced by generated stand-ins with the right page counts. The iPad-only build
 * downloads them in the page, so they are served here; the server build's test server does the same
 * on its side (tests/fixtures/pearsonFetchMock.mjs).
 */
export async function usePearsonStandIns(page: Page) {
  if (!LOCAL_TARGET) return;
  await page.route(`${PEARSON_BASE}/**`, async (route) => {
    const bytes = await standInFor(route.request().url());
    if (!bytes) return route.fulfill({ status: 404, body: "Not found", headers: { "access-control-allow-origin": "*" } });
    return route.fulfill({ status: 200, contentType: "application/pdf", body: Buffer.from(bytes), headers: { "access-control-allow-origin": "*" } });
  });
}

/** MadAsMaths booklets are replaced by a generated one, in the same way. */
export async function useBookletStandIn(page: Page) {
  if (!LOCAL_TARGET) return;
  await page.route(`${MAD_BASE}/**`, async (route) => route.fulfill({ status: 200, contentType: "application/pdf", body: await sampleBooklet({ title: route.request().url().split("/").pop() }), headers: { "access-control-allow-origin": "*" } }));
}

/** The PDFs of a set of questions by topic are replaced by generated ones, in the same way. */
export async function useTopicalStandIns(page: Page) {
  if (!LOCAL_TARGET) return;
  await page.route(`${TOPICAL_BASE}**`, async (route) => {
    const bytes = await topicalStandIn(route.request().url());
    if (!bytes) return route.fulfill({ status: 404, body: "Not found", headers: { "access-control-allow-origin": "*" } });
    return route.fulfill({ status: 200, contentType: "application/pdf", body: bytes, headers: { "access-control-allow-origin": "*" } });
  });
}

/** The drawing surface of a workspace page, found by the page's label. */
export function inkSurface(page: Page, label?: string): Locator {
  const section = label ? page.locator(`section[aria-label="${label}"]`) : page.locator("section[aria-label]").first();
  return section.locator('svg[role="img"]');
}

export async function strokeCount(surface: Locator): Promise<number> {
  const label = (await surface.getAttribute("aria-label")) ?? "";
  const m = /: (\d+) handwritten stroke/.exec(label);
  return m ? Number(m[1]) : -1;
}

export function expectStrokes(surface: Locator, n: number) {
  return expect(surface).toHaveAttribute("aria-label", new RegExp(`: ${n} handwritten strokes?$`));
}

export async function scrollToTop(surface: Locator) {
  await surface.evaluate((el) => el.scrollIntoView({ block: "start" }));
  await surface.page().waitForTimeout(250);
  const box = await surface.boundingBox();
  if (!box) throw new Error("drawing surface is not visible");
  return box;
}

export function saveStatus(page: Page) {
  return page.getByRole("button", { name: /^Save status:/ }).first();
}

export async function expectSaved(page: Page) {
  await expect(saveStatus(page)).toHaveAttribute("data-sync-status", "saved", { timeout: 15_000 });
}

/** Waits until the server itself holds this many strokes for the document. */
export async function expectServerStrokes(page: Page, documentId: string, n: number) {
  await expect
    .poll(async () => (await api(page, "GET", `/api/documents/${documentId}`)).strokes.length, { timeout: 15_000 })
    .toBe(n);
}

type Point = [x: number, y: number, pressure?: number];

/** A wavy line of points with changing pressure, like handwriting. */
export function wave(x: number, y: number, length = 220, steps = 20, amplitude = 8): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= steps; i++) pts.push([x + (length * i) / steps, y + Math.sin(i / 2) * amplitude, 0.3 + (i % 5) * 0.1]);
  return pts;
}

/**
 * Apple Pencil input, sent through the Chrome DevTools protocol as pen pointer events with
 * pressure, the same events Safari on iPad produces for the Pencil.
 */
export async function pencil(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  const send = (type: "mousePressed" | "mouseMoved" | "mouseReleased", x: number, y: number, force: number, buttons: number) =>
    cdp.send("Input.dispatchMouseEvent", { type, x, y, button: "left", buttons, clickCount: 1, pointerType: "pen", force });
  return {
    async stroke(points: Point[]) {
      const [x0, y0, f0 = 0.5] = points[0];
      await send("mousePressed", x0, y0, f0, 1);
      for (const [x, y, f = 0.5] of points.slice(1)) await send("mouseMoved", x, y, f, 1);
      const [xl, yl] = points[points.length - 1];
      await send("mouseReleased", xl, yl, 0, 0);
    },
  };
}

export async function mouseStroke(page: Page, points: Point[]) {
  await page.mouse.move(points[0][0], points[0][1]);
  await page.mouse.down();
  for (const [x, y] of points.slice(1)) await page.mouse.move(x, y);
  await page.mouse.up();
}

import { readFileSync } from "node:fs";
import { api, expect, expectSaved, expectStrokes, inkSurface, pencil, scrollToTop, test, wave } from "../e2e/helpers";

test.skip(process.env.IAL_TARGET !== "local", "Only for the iPad-only build.");

test("work is kept in the browser across reloads", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Home" })).toBeVisible();
  // There is no sign-in in this build.
  await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
  await api(page, "PATCH", "/api/units/WFM03", { status: "excluded" });
  await page.reload();
  const cur = await api(page, "GET", "/api/curriculum");
  expect(cur.subjects.flatMap((s: any) => s.units).find((u: any) => u.id === "WFM03").status).toBe("excluded");
});

test("writing is still saved after iPadOS cuts the app's connection to its storage", async ({ page, errors }) => {
  // Keeps every connection the app opens, so the test can cut them as iPadOS does.
  await page.addInitScript(() => {
    const all: IDBDatabase[] = ((window as any).connections = []);
    const open = IDBFactory.prototype.open;
    IDBFactory.prototype.open = function (...args) {
      const r = open.apply(this, args);
      r.addEventListener("success", () => all.push(r.result));
      return r;
    };
  });
  const cut = () => page.evaluate(() => (window as any).connections.splice(0).forEach((c: IDBDatabase) => c.close()));
  await page.goto("/");
  const doc = await api(page, "POST", "/api/documents", { kind: "notebook", title: "Cut off", unitId: "WMA11" });
  await page.goto(`/workspace/${doc.document.id}`);
  const surface = inkSurface(page, "Page 1");
  const box = await scrollToTop(surface);
  const pen = await pencil(page);
  await pen.stroke(wave(box.x + 60, box.y + 120));
  await expectSaved(page);
  await cut();
  await pen.stroke(wave(box.x + 60, box.y + 180));
  await expectSaved(page);
  await cut();
  await api(page, "POST", "/api/flashcards", { unitId: "WMA11", front: "Made after the cut", back: "Kept" });

  // Storage full: the app says what is wrong, keeps the change and saves it once there is room.
  errors.allow(/Saving failed|507/);
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (...args) {
      if (this.name === "kv" && (window as any).full !== false) throw new DOMException("full", "QuotaExceededError");
      return put.apply(this, args);
    };
  });
  await pen.stroke(wave(box.x + 60, box.y + 240));
  const status = page.getByRole("button", { name: /^Save status:/ }).first();
  await status.click();
  await expect(page.getByText("The iPad's storage is full, so this was not saved.")).toBeVisible();
  await page.evaluate(() => ((window as any).full = false));
  await page.getByRole("button", { name: "Retry now" }).click();
  await expectSaved(page);
  await expect(page.getByText("The iPad's storage is full, so this was not saved.")).toHaveCount(0);
  await expect(page.getByText(/^Everything is saved on this iPad\. Last saved [^.]+\.$/)).toBeVisible();

  await page.reload();
  await expectStrokes(inkSurface(page, "Page 1"), 3);
  await expectSaved(page);
  expect((await api(page, "GET", "/api/flashcards?unitId=WMA11&search=Made%20after")).total).toBe(1);
});

test("the API key is kept on the device and checked before it is saved", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByText("No Anthropic API key is saved.")).toBeVisible();
  await page.getByLabel("API key").fill("not-a-key");
  await page.getByRole("button", { name: "Save key" }).click();
  await expect(page.getByText("does not look like an Anthropic API key")).toBeVisible();
  await page.getByLabel("API key").fill("sk-ant-example-9876");
  await page.getByRole("button", { name: "Save key" }).click();
  await expect(page.getByText("ending in 9876")).toBeVisible();
  await page.reload();
  await expect(page.getByText("ending in 9876")).toBeVisible();
  await page.getByLabel("Marking model").selectOption("claude-opus-5-6");
  await expect(page.getByText("available to it")).toContainText("claude-opus-5-6 are");
  if (process.env.SHOT_AI) await page.screenshot({ path: process.env.SHOT_AI });
  await page.reload();
  await expect(page.getByLabel("Marking model")).toHaveValue("claude-opus-5-6");
  await page.getByLabel("Tutor model").selectOption("claude-haiku-5-5");
  await expect(page.getByText("available to it")).toContainText("claude-sonnet-5-5, claude-haiku-5-5 and claude-opus-5-6 are");
  await page.reload();
  await expect(page.getByLabel("Tutor model")).toHaveValue("claude-haiku-5-5");
  await page.getByLabel("Tutor model").selectOption({ label: "Same as the main model" });
  await page.getByLabel("Marking model").selectOption({ label: "Same as the main model" });
  await page.getByLabel("Main model").selectOption({ label: "Another model ID" });
  await page.getByLabel("Model ID", { exact: true }).fill("claude-sonnet-5");
  await page.getByRole("button", { name: "Save model" }).click();
  await expect(page.getByText("available to it")).toContainText("claude-sonnet-5");
  await page.getByRole("button", { name: "Remove key" }).click();
  await expect(page.getByText("No Anthropic API key is saved.")).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("ial.local.ai") ?? "{}").apiKey)).toBeNull();
});

test("a backup file restores everything on another device", async ({ page, browser }, testInfo) => {
  await page.goto("/");
  const doc = await api(page, "POST", "/api/documents", { kind: "notebook", title: "Backed up notebook", unitId: "WMA11" });
  await page.goto(`/workspace/${doc.document.id}`);
  const surface = inkSurface(page, "Page 1");
  const box = await scrollToTop(surface);
  const pen = await pencil(page);
  await pen.stroke(wave(box.x + 60, box.y + 150));
  await pen.stroke(wave(box.x + 60, box.y + 200));
  await expectStrokes(surface, 2);
  await expectSaved(page);

  await page.goto("/");
  await expect(page.getByText("Your work has never been backed up.")).toBeVisible();
  await page.goto("/settings");
  await expect(page.getByText("No backup has been saved from this iPad yet.")).toBeVisible();
  await page.getByRole("button", { name: "Make a backup file" }).click();
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Save to Files" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/^IAL-Study-backup-\d{4}-\d{2}-\d{2}\.tar$/);
  const file = testInfo.outputPath(download.suggestedFilename());
  await download.saveAs(file);
  await expect(page.getByText(/^Last backup:/)).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("Your work has never been backed up.")).toHaveCount(0);

  // A second "iPad": a new browser context with empty storage.
  const other = await browser.newContext({ viewport: { width: 1180, height: 820 } });
  const page2 = await other.newPage();
  await page2.goto("/settings");
  await page2.getByTestId("restore-input").setInputFiles({ name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("not a backup") });
  await page2.getByRole("button", { name: "Replace and restart" }).click();
  await expect(page2.getByText("This is not an IAL Study backup file.")).toBeVisible();
  await page2.getByRole("button", { name: "Cancel" }).click();

  await page2.getByTestId("restore-input").setInputFiles({ name: "backup.tar", mimeType: "application/x-tar", buffer: readFileSync(file) });
  const reloaded = page2.waitForEvent("load");
  await page2.getByRole("button", { name: "Replace and restart" }).click();
  await reloaded;
  await expect(page2.getByRole("heading", { name: "Settings" })).toBeVisible();
  const restored = await api(page2, "GET", `/api/documents/${doc.document.id}`);
  expect(restored.document.title).toBe("Backed up notebook");
  expect(restored.strokes).toHaveLength(2);
  await page2.goto(`/workspace/${doc.document.id}`);
  await expectStrokes(inkSurface(page2, "Page 1"), 2);
  await other.close();
});

test("the app opens and saves writing with no connection", async ({ page, context, errors }) => {
  errors.allow(/ERR_INTERNET_DISCONNECTED|Failed to load resource/);
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  const doc = await api(page, "POST", "/api/documents", { kind: "notebook", title: "Offline notebook", unitId: "WMA11" });

  await context.setOffline(true);
  await page.goto(`/workspace/${doc.document.id}`);
  const surface = inkSurface(page, "Page 1");
  const box = await scrollToTop(surface);
  await (await pencil(page)).stroke(wave(box.x + 60, box.y + 150));
  await expectStrokes(surface, 1);
  await expectSaved(page);
  await page.reload();
  await expectStrokes(inkSurface(page, "Page 1"), 1);
  await context.setOffline(false);
});

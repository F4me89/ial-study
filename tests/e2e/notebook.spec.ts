import { api, expect, LOCAL_TARGET, expectSaved, expectServerStrokes, expectStrokes, inkSurface, mouseStroke, pencil, saveStatus, scrollToTop, test, wave } from "./helpers";

const OFFLINE_ERRORS = /ERR_INTERNET_DISCONNECTED|Failed to load resource|Failed to fetch/;

test("writing in a notebook: pen, eraser, area clear, undo and reload", async ({ page }) => {
  await page.goto("/progress/history");
  await page.getByRole("radio", { name: "Written work" }).click();
  await page.getByRole("button", { name: "New notebook" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Title").fill("S1 rough work");
  await dialog.getByLabel("Unit").selectOption("WST01");
  await dialog.getByRole("button", { name: "Create and open" }).click();
  await page.waitForURL(/\/workspace\/[^/]+$/);
  await expect(page.getByRole("heading", { name: "S1 rough work" })).toBeVisible();

  const surface = inkSurface(page, "Page 1");
  await expectStrokes(surface, 0);
  const box = await scrollToTop(surface);

  // One stroke with the mouse, three with the pencil.
  await mouseStroke(page, wave(box.x + 80, box.y + 120));
  const pen = await pencil(page);
  for (let i = 0; i < 3; i++) await pen.stroke(wave(box.x + 80, box.y + 200 + i * 40));
  await expectStrokes(surface, 4);
  await expectSaved(page);

  // The eraser removes the stroke it crosses; undo and redo bring it back and remove it again.
  await page.getByRole("button", { name: /^Eraser/ }).click();
  await mouseStroke(page, [
    [box.x + 150, box.y + 95],
    [box.x + 150, box.y + 150],
  ]);
  await expectStrokes(surface, 3);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expectStrokes(surface, 4);
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  await expectStrokes(surface, 3);
  await page.keyboard.press("Control+z");
  await expectStrokes(surface, 4);

  // Clearing an area cuts the three pencil strokes and keeps the parts on either side.
  await page.getByRole("button", { name: /^Clear an area/ }).click();
  await mouseStroke(page, [
    [box.x + 180, box.y + 180],
    [box.x + 205, box.y + 260],
    [box.x + 230, box.y + 330],
  ]);
  await expectStrokes(surface, 7);
  await page.keyboard.press("Control+z");
  await expectStrokes(surface, 4);
  await page.keyboard.press("Control+Shift+z");
  await expectStrokes(surface, 7);
  await page.getByRole("button", { name: "Pen (P)" }).click();

  await expectSaved(page);
  await page.reload();
  await expectStrokes(inkSurface(page, "Page 1"), 7);

  // An extra page is saved too.
  await page.getByRole("button", { name: "Add a page at the end" }).click();
  await expect(page.locator("section[aria-label]")).toHaveCount(2);
  await expectSaved(page);
  await page.reload();
  await expect(page.locator("section[aria-label]")).toHaveCount(2);
});

test("writing offline is kept on the device and sent when the connection returns", async ({ page, context, errors }) => {
  test.skip(LOCAL_TARGET, "The iPad-only build has no server to send to; tests/e2e-ipad covers it offline.");
  errors.allow(OFFLINE_ERRORS);
  const doc = await api(page, "POST", "/api/documents", { kind: "notebook", title: "Offline notebook", unitId: "WMA11" });
  const id = doc.document.id;
  await page.goto(`/workspace/${id}`);
  const surface = inkSurface(page, "Page 1");
  let box = await scrollToTop(surface);
  const pen = await pencil(page);
  await pen.stroke(wave(box.x + 60, box.y + 150));
  await expectStrokes(surface, 1);
  await expectServerStrokes(page, id, 1);
  // The service worker downloads the app once. If the connection drops halfway, it starts again on
  // the next visit, so let it finish first.
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));

  await context.setOffline(true);
  await pen.stroke(wave(box.x + 60, box.y + 220));
  await pen.stroke(wave(box.x + 60, box.y + 260));
  await expectStrokes(surface, 2 + 1);
  await expect(saveStatus(page)).toHaveAttribute("data-sync-status", /offline|waiting/);
  // Playwright's request client is not affected by the browser being offline, so it shows what
  // the server has: only the stroke written before the connection dropped.
  expect((await api(page, "GET", `/api/documents/${id}`)).strokes).toHaveLength(1);

  await context.setOffline(false);
  await expectServerStrokes(page, id, 3);
  await expectSaved(page);

  // The service worker keeps the app itself, and the device copy keeps the document, so the
  // workspace opens with no connection at all.
  await page.reload();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText("You are offline, so this is the copy saved on this device")).toBeVisible();
  const offlineSurface = inkSurface(page, "Page 1");
  await expectStrokes(offlineSurface, 3);
  box = await scrollToTop(offlineSurface);
  await (await pencil(page)).stroke(wave(box.x + 60, box.y + 320));
  await expectStrokes(offlineSurface, 4);

  await context.setOffline(false);
  await expectServerStrokes(page, id, 4);
  await expectSaved(page);
});

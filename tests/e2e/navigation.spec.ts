import { api, expect, test } from "./helpers";

test("every section of the app opens", async ({ page }) => {
  const pages: [string, string | RegExp][] = [
    ["/subjects", "Subjects"],
    ["/questions", "Question bank"],
    ["/papers", "Past papers"],
    ["/flashcards", "Flashcards"],
    ["/progress", "Progress"],
    ["/history", "Learning history"],
    ["/settings", "Settings"],
    ["/no-such-page", "Page not found"],
  ];
  await page.goto("/");
  await expect(page.locator("h1").first()).toBeVisible();
  for (const [path, heading] of pages) {
    await page.goto(path);
    await expect(page.locator("h1").first()).toHaveText(heading);
  }
});

test("each applied unit is its own unit with its own topics", async ({ page }) => {
  const cur = await api(page, "GET", "/api/curriculum");
  const bySubject = Object.fromEntries(cur.subjects.map((s: any) => [s.id, s.units.map((u: any) => u.shortCode)]));
  expect(bySubject.mathematics).toEqual(["P1", "P2", "P3", "P4", "S1", "M1"]);
  expect(bySubject["further-mathematics"]).toEqual(expect.arrayContaining(["S2", "M2", "D1"]));

  for (const [id, code] of [["WST01", "S1"], ["WME01", "M1"], ["WST02", "S2"], ["WME02", "M2"], ["WDM11", "D1"]]) {
    await page.goto(`/units/${id}`);
    await expect(page.locator("h1").first()).toContainText(code);
    await expect(page.getByText(id, { exact: true }).first()).toBeVisible();
    const detail = await api(page, "GET", `/api/units/${id}`);
    expect(detail.topics.length).toBeGreaterThan(3);
    expect(detail.topics.every((t: any) => t.id.startsWith(`${id}:`))).toBe(true);
  }
});

test("every unit and a topic in each opens without errors", async ({ page }) => {
  const cur = await api(page, "GET", "/api/curriculum");
  const units = cur.subjects.flatMap((s: any) => s.units);
  expect(units).toHaveLength(20);
  for (const u of units) {
    await page.goto(`/units/${u.id}`);
    await expect(page.locator("h1").first()).toContainText(u.shortCode);
    const detail = await api(page, "GET", `/api/units/${u.id}`);
    const topic = detail.topics.find((t: any) => t.depth > 0) ?? detail.topics[0];
    await page.goto(`/topics/${encodeURIComponent(topic.id)}`);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.getByText("Page not found")).toHaveCount(0);
  }
});

test("the tutor says plainly that it needs an API key", async ({ page }) => {
  await page.goto("/subjects");
  await page.getByRole("button", { name: "Tutor", exact: true }).click();
  await expect(page.getByRole("complementary", { name: "Tutor" })).toContainText("No API key is configured");
  const ai = await api(page, "GET", "/api/ai/status");
  expect(ai).toMatchObject({ configured: false, model: "claude-sonnet-5-5" });
});

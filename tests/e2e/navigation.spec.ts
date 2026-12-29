import { api, expect, test } from "./helpers";
import { SUBJECTS } from "../../src/shared/curriculum";

test("every section of the app opens", async ({ page }) => {
  const pages: [string, string | RegExp][] = [
    ["/", "Home"],
    ["/topics", "Topics"],
    ["/questions", "Questions"],
    ["/papers", "Papers"],
    ["/flashcards", "Flashcards"],
    ["/progress", "Progress"],
    ["/progress/history", "Progress"],
    // Addresses from before the menu was shortened still work.
    ["/subjects", "Topics"],
    ["/history", "Progress"],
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
    await expect(page.locator("h2").first()).toContainText(code);
    await expect(page.getByRole("radio", { checked: true })).toContainText(code);
    await page.getByRole("button", { name: `About the ${code} exam` }).click();
    await expect(page.getByText(id, { exact: true }).first()).toBeVisible();
    const detail = await api(page, "GET", `/api/units/${id}`);
    expect(detail.topics.length).toBeGreaterThan(3);
    expect(detail.topics.every((t: any) => t.id.startsWith(`${id}:`))).toBe(true);
  }
});

for (const subject of SUBJECTS) {
  test(`every unit of ${subject.name}, and a topic in each, opens without errors`, async ({ page }) => {
    const { subjects } = await api(page, "GET", "/api/curriculum");
    const units = subjects.find((s: any) => s.id === subject.id).units;
    expect(units.map((u: any) => u.id)).toEqual(subject.units.map((u) => u.id));
    for (const u of units) {
      await page.goto(`/units/${u.id}`);
      await expect(page.locator("h2").first()).toContainText(u.shortCode);
      const detail = await api(page, "GET", `/api/units/${u.id}`);
      const topic = detail.topics.find((t: any) => t.depth > 0) ?? detail.topics[0];
      await page.goto(`/topics/${encodeURIComponent(topic.id)}`);
      await expect(page.locator("h1").first()).toBeVisible();
      await expect(page.getByText("Page not found")).toHaveCount(0);
    }
  });
}

test("the menu has five items, with settings behind the gear", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "Main" }).filter({ visible: true });
  await expect(menu.getByRole("link")).toHaveText(["Home", "Topics", "Papers", "Flashcards", "Progress"]);
  // Nothing done yet: no cards due and nothing to continue, so one topic is suggested.
  await expect(page.getByText("Suggested topic")).toBeVisible();
  await page.getByRole("link", { name: "Settings", exact: true }).click();
  await expect(page.locator("h1").first()).toHaveText("Settings");
  await menu.getByRole("link", { name: "Progress" }).click();
  await page.getByRole("tab", { name: "History" }).click();
  await page.waitForURL(/\/progress\/history$/);
  await expect(menu.getByRole("link", { name: "Progress" })).toHaveAttribute("aria-current", "page");
});

test("unit choices are made under Topics, for the subject in use only", async ({ page }) => {
  await page.goto("/topics");
  await page.getByRole("button", { name: "Units and exam dates" }).click();
  const dialog = page.getByRole("dialog", { name: "Mathematics units" });
  await expect(dialog.getByLabel("P1 status")).toHaveValue("included");
  await expect(dialog.getByText(/FP2/)).toHaveCount(0);
  await dialog.getByLabel("P4 exam date").fill("2031-01-15");
  await dialog.getByRole("button", { name: "Done" }).click();
  await expect.poll(async () => (await api(page, "GET", "/api/units/WMA14")).unit.examDate).toBe("2031-01-15");
  await page.getByRole("navigation", { name: "Main" }).filter({ visible: true }).getByRole("link", { name: "Home" }).click();
  await expect(page.getByRole("link", { name: /^P4 exam in \d+ days$/ })).toBeVisible();
  await api(page, "PATCH", "/api/units/WMA14", { examDate: null });
});

test("a topic has three tabs, and the back button keeps the one in use", async ({ page }) => {
  await page.goto("/topics");
  await page.getByRole("radio", { name: /^P2 / }).click();
  await page.waitForURL(/\/units\/WMA12$/);
  // Topics opens the unit looked at last.
  await page.goto("/topics");
  await expect(page.getByRole("radio", { name: /^P2 / })).toBeChecked();
  await page.goto(`/topics/${encodeURIComponent("WMA12:4.1")}`);
  await expect(page.getByRole("tab")).toHaveText([/^Cheat sheet/, /^Questions/, /^Flashcards/]);
  await page.getByRole("tab", { name: /^Questions/ }).click();
  await page.getByRole("link", { name: "Search these questions" }).click();
  await expect(page.locator("h1").first()).toHaveText("Questions");
  await page.goBack();
  await expect(page.getByRole("tab", { name: /^Questions/ })).toHaveAttribute("aria-selected", "true");
});

test("the tutor says plainly that it needs an API key", async ({ page }) => {
  await page.goto("/topics");
  await page.getByRole("button", { name: "Tutor", exact: true }).click();
  await expect(page.getByRole("complementary", { name: "Tutor" })).toContainText("No API key is configured");
  const ai = await api(page, "GET", "/api/ai/status");
  expect(ai).toMatchObject({ configured: false, model: "claude-sonnet-5-5" });
});

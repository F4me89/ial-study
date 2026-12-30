import { api, expect, LOCAL_TARGET, test, usePearsonStandIns } from "./helpers";

const TOPIC = "WMA12:1.3";

test("a topic shows question sets, then Pearson's questions with mark schemes, and saves them for offline", async ({ page }) => {
  await usePearsonStandIns(page);
  const own = await api(page, "POST", "/api/questions", { unitId: "WMA12", topicId: TOPIC, title: "My counter-example", marks: 2, contentMd: "Is $n^2 + n + 41$ always prime?", markSchemeMd: "B1" });
  const list = await api(page, "GET", `/api/questions?topicId=${encodeURIComponent(TOPIC)}&source=official&sort=year`);
  expect(list.total).toBeGreaterThan(1);

  await page.goto(`/topics/${encodeURIComponent(TOPIC)}?tab=questions`);
  const cards = page.locator("main section h2");
  await expect(cards.filter({ hasText: "Past paper questions" })).toBeVisible();
  // The sets come first, then Pearson's questions. The AI's are in their own section, with a label.
  const titles = async () => (await cards.allTextContents()).filter((x) => /questions/.test(x));
  await expect.poll(titles).toEqual(["Topical questions", "Past paper questions", "Your own questions", "AI-written questions"]);
  await expect(page.getByText("Not from Pearson")).toBeVisible();
  const first = list.questions[0];
  const name = `${first.resource.series} ${first.resource.year}, question ${first.questionNumber}`;
  const rows = page.locator("main section").filter({ has: page.getByRole("heading", { name: "Past paper questions", exact: true }) }).locator("li");
  await expect(rows).toHaveCount(list.total);
  await expect(rows.first()).toContainText(name);

  // The iPad version says plainly when papers can't load, and links to the steps.
  const notice = page.getByText("Past papers can't load on this iPad yet, because no relay is set up.");
  await expect(notice).toHaveCount(LOCAL_TARGET ? 1 : 0);

  const files = (await api(page, "GET", `/api/topics/${encodeURIComponent(TOPIC)}/files`)).files;
  await page.getByRole("button", { name: `Save topic for offline (${files.length})` }).click();
  await expect(page.getByText("All on this device")).toBeVisible({ timeout: 40_000 });

  await rows.first().getByRole("link", { name: /^Mark scheme for/ }).click();
  await expect(page.getByText("Official mark scheme", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: /1\.3 / }).first().click();
  await expect(page.getByRole("tab", { name: /^Questions/ })).toHaveAttribute("aria-selected", "true");

  await page.getByRole("button", { name: "Practise this topic" }).click();
  await expect(page.getByRole("dialog")).toContainText("past paper questions");
  await page.getByRole("dialog").getByRole("button", { name: "Open in workspace" }).click();
  await page.waitForURL(/\/workspace\/[^/]+$/);
  const doc = await api(page, "GET", `/api/documents/${page.url().split("/workspace/")[1]}`);
  expect(doc.questions.every((q: any) => q.source === "official")).toBe(true);
  await api(page, "PATCH", `/api/questions/${own.id}`, { archived: true });

  if (LOCAL_TARGET) {
    await page.goto(`/topics/${encodeURIComponent(TOPIC)}?tab=questions`);
    await page.getByRole("link", { name: "See the steps" }).click();
    await expect(page.getByLabel("Relay address")).toBeInViewport();
  }
});

import { api, expect, expectServerStrokes, expectStrokes, inkSurface, mouseStroke, pencil, scrollToTop, test, wave } from "./helpers";

test("answer your own question by hand, export it and submit it", async ({ page }, testInfo) => {
  // The same test runs in landscape and portrait, so each run uses its own question.
  const title = `Quadratic inequality (${testInfo.project.name})`;
  await page.goto("/questions");
  await page.getByRole("button", { name: /^Other practice sets and tools/ }).click();
  await page.getByRole("button", { name: "Add a question" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Unit").selectOption("WMA11");
  await dialog.getByLabel("Title").fill(title);
  await dialog.getByLabel("Marks").fill("4");
  await dialog.getByLabel("Question", { exact: true }).fill(`Find the set of values of $x$ for which $$x^2 - 5x + 6 < 0.$$ (${testInfo.project.name})`);
  await dialog.getByRole("button", { name: "Add question" }).click();
  await page.waitForURL(/\/questions\/[^/]+$/);
  await expect(page.locator("main .katex").first()).toBeVisible();

  await page.getByRole("button", { name: "Answer by hand" }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: "Open the workspace" }).click();
  await page.waitForURL(/\/workspace\/[^/]+$/);
  const documentId = page.url().split("/workspace/")[1];

  // The question is laid out on paper, labelled as the student's own, with an answer page after it.
  const sections = page.locator("section[aria-label]");
  await expect(sections).toHaveCount(2);
  await expect(sections.nth(0)).toHaveAttribute("aria-label", title);
  await expect(sections.nth(1)).toHaveAttribute("aria-label", `Answer: ${title}`);
  await expect(sections.nth(0).locator(".katex").first()).toBeVisible();
  await expect(sections.nth(0).getByText("Your question")).toBeVisible();

  const answer = inkSurface(page, `Answer: ${title}`);
  let box = await scrollToTop(answer);
  const pen = await pencil(page);
  for (let i = 0; i < 3; i++) await pen.stroke(wave(box.x + 60, box.y + 120 + i * 34));
  await expectStrokes(answer, 3);

  // Highlighting the question text.
  await page.getByRole("button", { name: "Highlighter (H)" }).click();
  const question = inkSurface(page, title);
  box = await scrollToTop(question);
  await mouseStroke(page, [
    [box.x + 50, box.y + 75],
    [box.x + 180, box.y + 76],
    [box.x + 300, box.y + 75],
  ]);
  await expectStrokes(question, 1);
  await expect(question.locator("path.ink-highlighter")).toHaveCount(1);

  // Zoom changes the size on screen, not the writing.
  const before = (await question.boundingBox())!.width;
  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect.poll(async () => (await question.boundingBox())!.width).toBeGreaterThan(before * 1.1);
  await page.getByRole("button", { name: "Fit to width" }).click();
  await expect.poll(async () => Math.round((await question.boundingBox())!.width)).toBe(Math.round(before));
  await expectStrokes(question, 1);

  await expectServerStrokes(page, documentId, 4);
  const pdf = await page.evaluate(async (url) => {
    const r = await fetch(url);
    return { status: r.status, type: r.headers.get("content-type"), head: new TextDecoder().decode((await r.arrayBuffer()).slice(0, 5)) };
  }, `/api/documents/${documentId}/export.pdf`);
  expect(pdf).toEqual({ status: 200, type: "application/pdf", head: "%PDF-" });

  await page.getByRole("button", { name: "Finish", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Submit 1 answer and finish" }).click();
  await page.waitForURL(/\/submitted$/, { timeout: 30_000 });

  // Opened again after finishing, the workspace is read-only.
  await page.goto(`/workspace/${documentId}`);
  await expect(page.getByText(/You finished this/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Pen (P)" })).toHaveCount(0);
  await expectStrokes(inkSurface(page, `Answer: ${title}`), 3);
  const attempts = await api(page, "GET", `/api/attempts?documentId=${documentId}`);
  expect(attempts).toHaveLength(1);
});

test("question bank filters keep units apart", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "ipad-portrait", "layout-independent");
  const make = (unitId: string, title: string) =>
    api(page, "POST", "/api/questions", { unitId, title, marks: 3, contentMd: `${title}: state the definition. ${crypto.randomUUID()}`, markSchemeMd: "B1 B1 B1" });
  await make("WST01", "S1 discrete random variable");
  await make("WST02", "S2 Poisson distribution");
  await make("WDM11", "D1 Prim's algorithm");

  await page.goto("/units/WST02");
  await expect(page.getByRole("button", { name: /^Subject: Further Mathematics/ })).toBeVisible();
  await page.goto("/questions");
  const unitFilter = page.getByRole("combobox", { name: "Unit" }).first();
  await unitFilter.selectOption("WST02");
  await expect(page.getByText("S2 Poisson distribution")).toBeVisible();
  // S1 is a Mathematics unit, so Further Mathematics does not offer it at all.
  await expect(unitFilter.locator('option[value="WST01"]')).toHaveCount(0);
  await expect(page.getByText("S1 discrete random variable")).toHaveCount(0);
  await expect(page.getByText("D1 Prim's algorithm")).toHaveCount(0);
  await unitFilter.selectOption("WDM11");
  await expect(page.getByText("D1 Prim's algorithm")).toBeVisible();
  await expect(page.getByText("S2 Poisson distribution")).toHaveCount(0);
});

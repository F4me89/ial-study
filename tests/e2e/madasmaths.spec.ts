import { api, expect, expectServerStrokes, expectStrokes, inkSurface, pencil, test, useBookletStandIn, wave } from "./helpers";

// The booklet in these tests is generated (tests/fixtures/booklet.mjs): real ones may not be shared.

const SHOT = process.env.SHOT_MAD;

test("a MadAsMaths booklet opens in the app, hides its answers, and is marked by the student", async ({ page }) => {
  await useBookletStandIn(page);
  await page.goto(`/topics/${encodeURIComponent("WMA14:6")}?tab=questions`);
  await page.getByRole("link", { name: /Integration by parts/ }).click();
  await page.waitForURL(/\/booklets\/integration_by_parts/);
  // It downloads and finds its questions without being asked.
  await expect(page.getByText("Questions: 0 of 4 marked")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: "Question 2, difficulty ***+: Not marked" }).click();
  await page.waitForURL(/\/workspace\/[^/]+\?q=/);
  const documentId = /workspace\/([^?]+)/.exec(page.url())![1];

  // Opened at question 2, with the printed answers of both questions on the page covered.
  const paper = page.locator('section[aria-label="Page 2"]');
  await expect(paper.locator('canvas[aria-label="Page 2"]')).toBeVisible();
  await expect(page.getByLabel("Go to a question")).toHaveValue(/.+/);
  await expect(page.getByLabel("Go to a question").locator("option:checked")).toHaveText("Question 2 (***+)");
  expect(await paper.getByText("Answer hidden").count()).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole("button", { name: "Submit", exact: true })).toHaveCount(0);

  // Writing under question 2 belongs to question 2 only.
  const mark2 = page.getByRole("button", { name: "Question 2: Mark" });
  await page.waitForTimeout(300);
  const at = (await mark2.boundingBox())!;
  const pen = await pencil(page);
  await pen.stroke(wave(at.x - 600, at.y + 120));
  await pen.stroke(wave(at.x - 600, at.y + 160));
  await expectStrokes(inkSurface(page, "Page 2"), 2);
  await expectServerStrokes(page, documentId, 2);
  await page.getByRole("button", { name: "Question 1: Mark" }).click();
  const panel = page.getByRole("dialog");
  await expect(panel.getByText("Nothing is written here yet.")).toBeVisible();
  await panel.getByRole("button", { name: "Close" }).click();

  // The solution stays hidden until asked for, then the student marks it.
  await mark2.click();
  await expect(panel.getByRole("img", { name: "Your working" })).toBeVisible();
  await expect(panel.getByRole("img", { name: /^The booklet's solution/ })).toHaveCount(0);
  await panel.getByRole("button", { name: "Show the solution" }).click();
  await expect(panel.getByRole("img", { name: /^The booklet's solution/ })).toHaveCount(3);
  if (SHOT) await page.screenshot({ path: SHOT });
  await panel.getByRole("button", { name: "Partly right" }).click();
  await expect(panel.getByText("You marked it partly right")).toBeVisible();
  await panel.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("button", { name: "Question 2: Partly right" })).toBeVisible();

  // An extra page goes after the question, and its writing counts as the question's.
  await page.getByRole("button", { name: "Add a page for question 1" }).click();
  const extra = page.locator('section[aria-label="Answer: Question 1 (continued)"]');
  await expect(extra).toBeVisible();
  const surface = extra.locator('svg[role="img"]');
  await page.waitForTimeout(700);
  const box = (await surface.boundingBox())!;
  await pen.stroke(wave(box.x + 80, box.y + 200));
  await expectStrokes(surface, 1);
  await page.getByRole("button", { name: "Question 1: Mark" }).click();
  await expect(panel.getByRole("img", { name: "Your working" })).toBeVisible();
  await panel.getByRole("button", { name: "Right", exact: true }).click();
  await expect(panel.getByText("You marked it right")).toBeVisible();

  // The marks are on the booklet's page, beside the link, and with the student's other answers.
  await page.goto("/booklets/integration_by_parts");
  await expect(page.getByText("Questions: 2 of 4 marked")).toBeVisible();
  await expect(page.getByRole("button", { name: "Question 1, difficulty **: Right" })).toBeVisible();
  await page.goto(`/topics/${encodeURIComponent("WMA14:6")}?tab=questions`);
  await expect(page.getByRole("link", { name: /Integration by parts/ })).toContainText("2 of 4 marked");
  const attempts = await api<any[]>(page, "GET", `/api/attempts?documentId=${documentId}`);
  expect(attempts.map((a) => [a.selfMark, a.markedBy, a.score]).sort()).toEqual([["partly", "student", 0.5], ["right", "student", 1]]);
  await page.goto(`/attempts/${attempts.find((a) => a.selfMark === "partly").id}`);
  await expect(page.getByText("You marked it partly right")).toBeVisible();
  await expect(page.getByAltText("Page 1 of your handwritten answer")).toBeVisible();
  await page.getByRole("button", { name: "Wrong" }).click();
  await expect(page.getByText("You marked it wrong")).toBeVisible();

  // The PDF can go without losing the work, and comes back when asked.
  await page.goto("/booklets/integration_by_parts");
  await page.getByRole("button", { name: /^Remove the PDF from this/ }).click();
  await page.getByRole("button", { name: "Remove the PDF, keep my work" }).click();
  await expect(page.getByText("The PDF is off this device.")).toBeVisible();
  await expect(page.getByText("Questions: 2 of 4 marked")).toBeVisible();
  await page.getByRole("button", { name: "Download it again" }).click();
  await expect(page.getByRole("button", { name: "Continue" })).toBeVisible({ timeout: 20_000 });
});

test("practice papers are links to MadAsMaths", async ({ page, errors }) => {
  await page.goto("/units/WMA14");
  const link = page.getByRole("link", { name: /C4 papers/ });
  await expect(link).toHaveAttribute("href", /^https:\/\/madasmaths\.com\/archive_iygb_practice_papers_c4/);
  await expect(link).toHaveAttribute("target", "_blank");
  await page.goto("/units/WBI11");
  await expect(page.getByRole("button", { name: /^About the Unit 1 exam/ })).toBeVisible();
  await expect(page.getByText("MadAsMaths practice papers")).toHaveCount(0);
  // The server knows which booklets there are, so the page asks it and gets a 404.
  errors.allow(/status of 404/);
  await page.goto("/booklets/not_a_booklet");
  await expect(page.getByText("The app does not list a booklet at this address.")).toBeVisible();
});

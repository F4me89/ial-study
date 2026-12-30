import { api, expect, expectServerStrokes, expectStrokes, inkSurface, pencil, test, useTopicalStandIns, wave } from "./helpers";

// The PDFs in these tests are generated (tests/fixtures/topical.mjs): real ones may not be shared.

test.use({ subject: "physics" });

const TOPIC = "WPH15:5.3.125";
const TAB = `/topics/${encodeURIComponent(TOPIC)}?tab=questions`;
const SHOT = process.env.SHOT_TOPICAL;

test("a set of questions by topic opens in the app and is marked against its mark scheme", async ({ page }) => {
  await useTopicalStandIns(page);
  await page.goto(TAB);
  // The sets are the first thing on the tab.
  await expect(page.locator("main section h2").first()).toHaveText("Topical questions");
  const link = page.getByRole("link", { name: /^Thermal Energy \(set 2\)/ });
  await expect(link).toContainText("2 questions · 0.1 MB");
  await link.click();
  await page.waitForURL(/\/booklets\/physics-5-thermal-energy-set-2\?topic=/);

  // Both PDFs download without being asked, and the questions on this topic come first.
  await expect(page.getByText("Questions: 0 of 4 marked")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("is not the copy the app knows")).toHaveCount(0);
  const numbers = (section: string) => page.getByRole("region", { name: section }).getByRole("button");
  await expect(numbers("On this topic")).toHaveText([/^2\s*6 marks\s*To do$/, /^3\s*7 marks\s*To do$/]);
  await expect(numbers("The rest of the set")).toHaveText([/^1\s*5 marks\s*To do$/, /^4\s*10 marks\s*To do$/]);
  if (SHOT) await page.screenshot({ path: SHOT.replace(".png", "-set.png") });
  await page.getByRole("button", { name: "Start writing" }).click();
  await page.waitForURL(/\/workspace\/[^/]+\?q=/);
  const documentId = /workspace\/([^?]+)/.exec(page.url())![1];

  // It opens at the first question on the topic. That question starts half way down a page it shares.
  await expect(page.getByText("Past paper questions by topic, from Physics & Maths Tutor")).toBeVisible();
  await expect(page.getByLabel("Go to a question").locator("option:checked")).toHaveText("Question 2 (6)");
  const paper = page.locator('section[aria-label="Page 1"]');
  await expect(paper.locator('canvas[aria-label="Page 1"]')).toBeVisible();
  await expect(paper.getByText("Answer hidden")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Submit", exact: true })).toHaveCount(0);
  const mark2 = page.getByRole("button", { name: "Question 2: Mark" });
  await page.waitForTimeout(300);
  const at = (await mark2.boundingBox())!;
  const pen = await pencil(page);
  await pen.stroke(wave(at.x - 600, at.y + 120));
  await expectStrokes(inkSurface(page, "Page 1"), 1);
  await expectServerStrokes(page, documentId, 1);

  // The writing is question 2's. Question 1, above it, has none.
  const panel = page.getByRole("dialog");
  await page.getByRole("button", { name: "Question 1: Mark" }).click();
  await expect(panel.getByRole("heading", { name: "Question 1 (5 marks)" })).toBeVisible();
  await expect(panel.getByText("Nothing is written here yet.")).toBeVisible();
  await panel.getByRole("button", { name: "Close" }).click();
  await mark2.click();
  await expect(panel.getByRole("img", { name: "Your working" })).toBeVisible();
  const scheme = panel.getByRole("img", { name: /^The mark scheme/ });
  await expect(scheme).toHaveCount(0);
  await panel.getByRole("button", { name: "Show the mark scheme" }).click();
  await expect(scheme).toHaveCount(1);
  // Cut from the set's other PDF: the answer to question 2 is 495 by 244 points.
  const box = (await scheme.boundingBox())!;
  expect(box.width / box.height).toBeCloseTo(495 / 244.2, 1);
  if (SHOT) await page.screenshot({ path: SHOT });
  await panel.getByRole("button", { name: "Partly right" }).click();
  await expect(panel.getByText("You marked it partly right")).toBeVisible();
  await panel.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("button", { name: "Question 2: Partly right" })).toBeVisible();

  // Back goes to the set as it was opened from the topic, and from there to the topic.
  await page.getByRole("button", { name: "Back" }).click();
  await page.waitForURL(/\/booklets\/physics-5-thermal-energy-set-2\?topic=/);
  await expect(page.getByText("Questions: 1 of 4 marked")).toBeVisible();
  await expect(page.getByRole("button", { name: "Question 2, 6 marks: Partly right" })).toBeVisible();
  await page.getByRole("link", { name: "← Topic", exact: true }).click();
  await expect(link).toContainText("1 of 2 marked");

  // It is with the student's other work, under the site's name.
  await page.goto("/questions?source=topical");
  await expect(page.getByText("Thermal Energy (set 2) Q2")).toBeVisible();
  const [attempt] = await api<any[]>(page, "GET", `/api/attempts?documentId=${documentId}`);
  expect(attempt).toMatchObject({ selfMark: "partly", markedBy: "student", score: 0.5, source: "topical", unitId: "WPH15" });
  await page.goto(`/attempts/${attempt.id}`);
  await expect(page.getByText("You marked it partly right")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open the set" })).toBeVisible();

  // The PDFs can go without losing the work, and come back when asked.
  await page.goto("/booklets/physics-5-thermal-energy-set-2");
  await page.getByRole("button", { name: /^Remove the PDFs from this/ }).click();
  await page.getByRole("button", { name: "Remove the PDFs, keep my work" }).click();
  await expect(page.getByText("The PDFs are off this device.")).toBeVisible();
  await expect(page.getByText("Questions: 1 of 4 marked")).toBeVisible();
  await page.getByRole("button", { name: "Download it again" }).click();
  await expect(page.getByRole("button", { name: "Continue" })).toBeVisible({ timeout: 20_000 });
});

test("sets are listed only in their own subject, and long lists open in full", async ({ page }) => {
  await page.goto(`/topics/${encodeURIComponent("WPH11:1.3")}?tab=questions`);
  const card = page.locator("main section").filter({ has: page.getByRole("heading", { name: "Topical questions" }) });
  await expect(card.getByRole("link")).toHaveCount(5);
  const all = await api<any[]>(page, "GET", `/api/topical?topicId=${encodeURIComponent("WPH11:1.3")}`);
  await card.getByRole("button", { name: `Show all ${all.length} sets` }).click();
  await expect(card.getByRole("link")).toHaveCount(all.length);
  for (const s of all) expect(s.name).toMatch(/^physics-/);
  // No set has a question on this topic, so its page looks as it did before.
  await page.goto(`/topics/${encodeURIComponent("WMA11:5.1")}?tab=questions`);
  await expect(page.getByRole("heading", { name: "Past paper questions" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Topical questions" })).toHaveCount(0);
});

test("a Maths set in one PDF shows its questions, and its mark scheme only when an answer is marked", async ({ page }) => {
  const NAME = "pure-3-basic-differentiation-older-c3-papers";
  await useTopicalStandIns(page);
  await page.goto(`/topics/${encodeURIComponent("WMA13:4.1")}?tab=questions`);
  await page.getByRole("link", { name: /^Basic differentiation \(older C3 papers\)/ }).click();
  await expect(page.getByText("Questions: 0 of 4 marked")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("is not the copy the app knows")).toHaveCount(0);
  await page.getByRole("button", { name: /^Question 4, / }).click();
  await page.waitForURL(/\/workspace\/[^/]+\?q=/);

  // The PDF has eight pages. The questions end on the third, where the mark scheme starts, so that part is covered.
  const third = page.locator('section[aria-label="Page 3"]');
  await expect(third).toBeAttached();
  await expect(page.locator('section[aria-label^="Page "]')).toHaveCount(3);
  await third.scrollIntoViewIfNeeded();
  await expect(third.getByText("Answer hidden")).toHaveCount(1);
  if (SHOT) await page.screenshot({ path: SHOT.replace(".png", "-one-pdf.png") });
  await page.getByRole("button", { name: "Question 4: Mark" }).click();
  const panel = page.getByRole("dialog");
  await panel.getByRole("button", { name: "Show the mark scheme" }).click();
  const scheme = panel.getByRole("img", { name: /^The mark scheme/ });
  await expect(scheme).toHaveCount(1);
  // The answer to question 4 is 493 by 486.2 points, on page 5 of the same PDF.
  const box = (await scheme.boundingBox())!;
  expect(box.width / box.height).toBeCloseTo(493 / 486.2, 1);
  await panel.getByRole("button", { name: "Right", exact: true }).click();
  await expect(panel.getByText("You marked it right")).toBeVisible();
  await panel.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("button", { name: "Question 4: Right" })).toBeVisible();

  await page.getByRole("button", { name: "Back" }).click();
  await page.waitForURL(new RegExp(`/booklets/${NAME}`));
  await expect(page.getByText("Questions: 1 of 4 marked")).toBeVisible();
  await page.getByRole("button", { name: /^Remove the PDF from this/ }).click();
  await page.getByRole("button", { name: "Remove the PDF, keep my work" }).click();
  await expect(page.getByText("The PDF is off this device.")).toBeVisible();
  await page.getByRole("button", { name: "Download it again" }).click();
  await expect(page.getByRole("button", { name: "Continue" })).toBeVisible({ timeout: 20_000 });
});

test("a Biology set says which printed questions it leaves out", async ({ page }) => {
  await useTopicalStandIns(page);
  await page.goto("/booklets/biology-4-natural-selection-evolution-and-speciation-biology-a-set-1");
  await expect(page.getByText("Questions: 0 of 4 marked")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Also printed in this set, but not marked here: question 3. It is outside your specification, printed twice, or missing its article or a full mark scheme.")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Question 4, / })).toBeVisible();
});

import { writeFileSync } from "node:fs";
import { makeSamplePaper } from "../fixtures/samplePaper";
import { api, expect, expectServerStrokes, expectStrokes, inkSurface, pencil, scrollToTop, test, wave } from "./helpers";

test("upload a paper, index it, sit it timed and submit handwritten answers", async ({ page }, testInfo) => {
  const file = testInfo.outputPath("sample-paper.pdf");
  writeFileSync(file, await makeSamplePaper());

  await page.goto("/papers");
  await page.getByRole("button", { name: "Upload", exact: true }).click();
  const upload = page.getByRole("dialog");
  await upload.getByLabel("File").setInputFiles(file);
  await upload.getByLabel("Unit").selectOption("WMA11");
  await upload.getByLabel("Title (optional)").fill("Sample practice paper");
  // A made-up fixture, so it stays labelled as the student's own upload.
  await expect(upload.getByRole("checkbox", { name: "This is an official Pearson document" })).not.toBeChecked();
  await upload.getByRole("button", { name: "Upload", exact: true }).click();
  await page.waitForURL(/\/papers\/[^/]+$/);
  await expect(page.locator("h1").first()).toContainText("Sample practice paper");

  await page.getByRole("button", { name: "Add a question by hand" }).click();
  const add = page.getByRole("dialog");
  for (const [n, marks, pageNo, title] of [
    ["1", "4", "2", "Turning point"],
    ["2", "5", "3", "Simultaneous equations"],
    ["3", "6", "4", "Stationary points"],
  ]) {
    await add.getByLabel("Number", { exact: true }).fill(n);
    await add.getByLabel("Marks", { exact: true }).fill(marks);
    await add.getByLabel("First page", { exact: true }).fill(pageNo);
    await add.getByLabel("Last page", { exact: true }).fill(pageNo);
    await add.getByLabel("Short title", { exact: true }).fill(title);
    await add.getByRole("button", { name: "Add question", exact: true }).click();
    await expect(page.getByText(title).first()).toBeVisible();
  }
  await page.keyboard.press("Escape");

  await page.getByRole("button", { name: /^Timed, \d+ minutes/ }).click();
  await page.waitForURL(/\/workspace\/[^/]+$/);
  const documentId = page.url().split("/workspace/")[1];
  await expect(page.getByText("Timed examination").first()).toBeVisible();

  // The printed pages are drawn from the uploaded PDF.
  await expect(page.locator("section[aria-label]")).toHaveCount(4);
  await expect(page.locator('section[aria-label="Page 2"] canvas')).toHaveCount(1);

  const pen = await pencil(page);
  for (const label of ["Page 2", "Page 3"]) {
    const surface = inkSurface(page, label);
    const box = await scrollToTop(surface);
    for (let i = 0; i < 3; i++) await pen.stroke(wave(box.x + 70, box.y + 200 + i * 30));
    await expectStrokes(surface, 3);
  }
  await expectServerStrokes(page, documentId, 6);

  // One question is handed in and the paper stays open.
  await scrollToTop(inkSurface(page, "Page 2"));
  await page.getByRole("button", { name: "Submit question" }).click();
  const one = page.getByRole("dialog");
  await expect(one.getByLabel("Question", { exact: true }).locator("option:checked")).toHaveText("Question 1: Turning point");
  await one.getByRole("button", { name: "Submit question 1" }).click();
  await expect(page.getByRole("dialog")).toContainText("Question 1 submitted", { timeout: 30_000 });
  await page.getByRole("dialog").getByRole("button", { name: "Keep writing" }).click();
  await expect(page.locator('section[aria-label="Page 2"]').getByRole("link", { name: "Submitted" })).toBeVisible();
  const page3 = inkSurface(page, "Page 3");
  const box3 = await scrollToTop(page3);
  await pen.stroke(wave(box3.x + 70, box3.y + 400));
  await expectStrokes(page3, 4);
  await expectServerStrokes(page, documentId, 7);

  // It is there to carry on with, on the paper's page and on Home.
  await page.goto("/");
  const home = page.locator("section").filter({ hasText: "Continue where you left off" });
  await expect(home).toContainText("Sample practice paper");
  await home.getByRole("button", { name: "Continue", exact: true }).first().click();
  await page.waitForURL(new RegExp(`/workspace/${documentId}$`));
  await page.getByRole("button", { name: "Back", exact: true }).click();

  await page.goto("/papers");
  await page.getByRole("link", { name: /Sample practice paper/ }).first().click();
  await expect(page.getByText("1 of 3 submitted")).toBeVisible();
  await page.getByRole("link", { name: "Continue" }).click();
  await expectStrokes(inkSurface(page, "Page 3"), 4);

  // Finishing hands in what is left and locks the paper.
  await page.getByRole("button", { name: "Finish paper" }).click();
  const submit = page.getByRole("dialog");
  await expect(submit).toContainText("AI-generated feedback, not official examiner marking");
  await expect(submit.getByRole("checkbox", { name: "Submit Question 1: Turning point" })).not.toBeChecked();
  await expect(submit.getByRole("checkbox", { name: "Submit Question 2: Simultaneous equations" })).toBeChecked();
  await expect(submit.getByRole("checkbox", { name: "Submit Question 3: Stationary points" })).toBeDisabled();
  await submit.getByRole("button", { name: "Submit 1 answer and finish" }).click();
  await page.waitForURL(/\/submitted$/, { timeout: 30_000 });
  await expect(page.getByText("Submitted under exam conditions, with no help from the tutor.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Read and mark all" })).toBeDisabled();
  await expect(page.getByText("AI is not configured: your answers are saved")).toBeVisible();

  const attempts = await api(page, "GET", `/api/attempts?documentId=${documentId}`);
  expect(attempts).toHaveLength(2);
  expect(attempts.every((a: any) => a.status === "submitted")).toBe(true);

  // Each answer keeps an image of the handwriting on the printed page.
  await page.locator('a[href^="/attempts/"]').first().click();
  const img = page.locator("main img").first();
  await expect(img).toBeVisible();
  const size = await img.evaluate((el: HTMLImageElement) => ({ w: el.naturalWidth, h: el.naturalHeight }));
  expect(size.w).toBe(1100);
  expect(size.h).toBeGreaterThan(1500);

  // A finished paper is locked, and can be reopened.
  await page.goto(`/workspace/${documentId}`);
  await expect(page.getByText(/You finished this/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Finish paper" })).toHaveCount(0);
  await page.getByRole("button", { name: "reopen it" }).click();
  await expect(page.getByRole("button", { name: "Finish paper" })).toBeVisible();
  const page4 = inkSurface(page, "Page 4");
  const box4 = await scrollToTop(page4);
  await pen.stroke(wave(box4.x + 70, box4.y + 200));
  await expectStrokes(page4, 1);
  expect(await api(page, "GET", `/api/attempts?documentId=${documentId}`)).toHaveLength(2);
});

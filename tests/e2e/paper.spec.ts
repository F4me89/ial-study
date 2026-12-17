import { writeFileSync } from "node:fs";
import { makeSamplePaper } from "../fixtures/samplePaper";
import { api, expect, expectServerStrokes, expectStrokes, inkSurface, pencil, scrollToTop, test, wave } from "./helpers";

test("upload a paper, index it, sit it timed and submit handwritten answers", async ({ page }, testInfo) => {
  const file = testInfo.outputPath("sample-paper.pdf");
  writeFileSync(file, await makeSamplePaper());

  await page.goto("/papers");
  await page.getByRole("button", { name: "Upload a document" }).first().click();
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

  await page.getByRole("button", { name: "Submit", exact: true }).click();
  const submit = page.getByRole("dialog");
  await expect(submit).toContainText("AI-generated feedback, not official examiner marking");
  await expect(submit.getByRole("checkbox", { name: "Submit Question 1: Turning point" })).toBeChecked();
  await expect(submit.getByRole("checkbox", { name: "Submit Question 3: Stationary points" })).toBeDisabled();
  await submit.getByRole("button", { name: /^Submit 2 answers/ }).click();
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
});

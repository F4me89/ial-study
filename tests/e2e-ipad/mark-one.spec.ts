import type { Page } from "@playwright/test";
import { fakeClaude } from "./claude";
import { api, expect, expectStrokes, inkSurface, pencil, scrollToTop, test, wave } from "../e2e/helpers";

test.skip(process.env.IAL_TARGET !== "local", "Only for the iPad-only build.");

const reading = { lines: [{ part: "", text: "$x = 1$", confidence: "high", note: "" }], diagrams: [], unclear: [], overallConfidence: "high", blank: false };
const feedback = {
  marksAvailable: 4, marksAwarded: 3, resultLabel: "partially_correct", confidence: "high", uncertainty: "", levelAwarded: "", parts: [], whatWasCorrect: ["The method is right."], whatWasIncorrect: [], marksLost: [],
  criteriaApplied: "Your mark scheme.", howToImprove: [], modelAnswer: "", examAdvice: [], mistakes: [], flashcards: [],
};

/** Writes an answer to the first of two questions and submits only that one. */
async function submitOne(page: Page) {
  await page.goto("/");
  const ids: string[] = [];
  for (const n of [1, 2]) ids.push((await api(page, "POST", "/api/questions", { unitId: "WMA11", title: `Question ${n}`, marks: 4, contentMd: `Solve $x - ${n} = 0$.`, markSchemeMd: "M1 A1" })).id);
  const doc = await api(page, "POST", "/api/documents", { kind: "questions", questionIds: ids, mode: "practice", title: "Two questions" });
  await page.goto(`/workspace/${doc.document.id}`);
  const pen = await pencil(page);
  const surface = inkSurface(page, "Answer: Question 1");
  const box = await scrollToTop(surface);
  await pen.stroke(wave(box.x + 60, box.y + 150));
  await expectStrokes(surface, 1);
  await page.getByRole("button", { name: "Submit question" }).tap();
  await page.getByRole("dialog").getByRole("button", { name: /^Submit/ }).tap();
  await expect(page.getByRole("dialog")).toContainText("Question 1 submitted", { timeout: 30_000 });
}

test("Check and mark it reads the handwriting at once, then marks what the student confirms", async ({ page }) => {
  const asked = await fakeClaude(page, [reading, feedback]);
  await submitOne(page);
  expect(asked).toHaveLength(0);

  await page.getByRole("link", { name: "Check and mark it" }).tap();
  await expect(page.getByLabel("Line 1", { exact: true })).toHaveValue("$x = 1$", { timeout: 20_000 });
  expect(asked).toHaveLength(1);
  await page.getByRole("button", { name: "This is what I wrote. Mark it" }).tap();
  await expect(page.getByText("The method is right.")).toBeVisible({ timeout: 20_000 });
  expect(asked).toHaveLength(2);
});

test("an answer that waits to be read never looks as if it is being read", async ({ page, errors }) => {
  await submitOne(page);
  await page.getByRole("link", { name: "Check and mark it" }).tap();
  // No key yet: the page says so and offers the reading, instead of waiting for one that never comes.
  await expect(page.getByRole("button", { name: "Read my handwriting" })).toBeDisabled();
  await expect(page.getByText("AI is not configured. Your answer is saved", { exact: false })).toBeVisible();
  await expect(page.getByText("Reading your handwriting", { exact: false })).toHaveCount(0);

  // A reading that fails can be tried again, here and from the finished paper.
  errors.allow(/did not match the expected format|\[http 50\d\].*transcribe|Failed to load resource/);
  const asked = await fakeClaude(page, [{ wrong: true }, reading]);
  await page.waitForTimeout(1500);
  await page.reload();
  await page.getByRole("button", { name: "Read my handwriting" }).tap();
  await expect(page.getByText("The last step failed", { exact: false })).toBeVisible({ timeout: 20_000 });
  const documentId = (await page.getByRole("link", { name: "Open the workspace" }).getAttribute("href"))!.split("/").pop();
  await page.goto(`/workspace/${documentId}/submitted`);
  await page.getByRole("button", { name: "Read my answers" }).tap();
  await expect(page.getByRole("heading", { name: "Check what the AI read: Question 1" })).toBeVisible({ timeout: 20_000 });
  expect(asked).toHaveLength(2);
});

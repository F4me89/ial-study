import { fakeClaude, pictures } from "./claude";
import { api, expect, expectStrokes, inkSurface, pencil, scrollToTop, test, wave } from "../e2e/helpers";

test.skip(process.env.IAL_TARGET !== "local", "Only for the iPad-only build.");

const reading = (text: string) => ({ lines: [{ part: "", text, confidence: "high", note: "" }], diagrams: [], unclear: [], overallConfidence: "high", blank: false });
const feedback = (marksAwarded: number) => ({
  marksAvailable: 4, marksAwarded, resultLabel: "partially_correct", confidence: "high", uncertainty: "", levelAwarded: "", parts: [], whatWasCorrect: ["The method is right."], whatWasIncorrect: [], marksLost: [],
  criteriaApplied: "Your mark scheme.", howToImprove: [], modelAnswer: "", examAdvice: [], mistakes: [], flashcards: [],
});

test("the student checks every reading before it is marked, can re-mark, and sees the cost", async ({ page }) => {
  const asked = await fakeClaude(page, [reading("$x = 1$"), reading("$x = 2$"), feedback(3), feedback(2), feedback(4)]);
  await page.goto("/");
  const ids: string[] = [];
  for (const n of [1, 2]) ids.push((await api(page, "POST", "/api/questions", { unitId: "WMA11", title: `Question ${n}`, marks: 4, contentMd: `Solve $x - ${n} = 0$.`, markSchemeMd: "M1 A1" })).id);
  const doc = await api(page, "POST", "/api/documents", { kind: "questions", questionIds: ids, mode: "practice", title: "Two questions" });
  await page.goto(`/workspace/${doc.document.id}`);
  const pen = await pencil(page);
  for (const n of [1, 2]) {
    const surface = inkSurface(page, `Answer: Question ${n}`);
    const box = await scrollToTop(surface);
    await pen.stroke(wave(box.x + 60, box.y + 150));
    await expectStrokes(surface, 1);
  }
  await page.getByRole("button", { name: "Finish", exact: true }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Submit 2 answers and finish" }).click();
  await page.waitForURL(/\/submitted$/, { timeout: 30_000 });

  await page.getByRole("button", { name: "Read my answers" }).click();
  await expect(page.getByRole("heading", { name: "Check what the AI read: Question 1" })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("2 to check")).toBeVisible({ timeout: 20_000 });
  expect(asked).toHaveLength(2);
  if (process.env.SHOT_MARKING) await page.screenshot({ path: process.env.SHOT_MARKING, fullPage: true });

  // The first reading is wrong. What the student corrects is what gets marked.
  await page.getByLabel("Line 1", { exact: true }).fill("$x = 7$");
  await page.getByRole("button", { name: "This is what I wrote. Mark it" }).click();
  await expect(page.getByRole("heading", { name: "Check what the AI read: Question 2" })).toBeVisible();
  await expect(page.getByLabel("Line 1", { exact: true })).toHaveValue("$x = 2$");
  await page.getByRole("button", { name: "This is what I wrote. Mark it" }).click();
  await expect(page.getByText("5/8")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("heading", { name: /^Check what the AI read/ })).toHaveCount(0);
  expect(JSON.stringify(asked[2].messages)).toContain("x = 7");
  expect(pictures(asked[2])).toBe(0);
  expect(asked[2].output_config.effort).toBe("medium");

  await page.getByRole("link", { name: /Question 2/ }).click();
  await expect(page.getByText("has cost $", { exact: false }).or(page.getByText("has cost under $", { exact: false }))).toBeVisible();
  await page.getByRole("button", { name: "Re-mark", exact: true }).click();
  await page.getByRole("button", { name: "Re-mark with claude-opus-5-6 (costs more)" }).click();
  await expect(page.getByText(/^Marked before: 2\/4/)).toBeVisible({ timeout: 20_000 });
  expect(asked[4].model).toBe("claude-opus-5-6");
  expect(pictures(asked[4])).toBe(1);
  if (process.env.SHOT_MARKING) await page.screenshot({ path: process.env.SHOT_MARKING.replace(".png", "-marked.png"), fullPage: true });

  await page.goto("/settings");
  await expect(page.getByText("5 requests, all subjects")).toBeVisible();
  await expect(page.getByText("Average of 2 answers this month, with reading the handwriting")).toBeVisible();
  if (process.env.SHOT_MARKING) await page.screenshot({ path: process.env.SHOT_MARKING.replace(".png", "-cost.png"), fullPage: true });
});

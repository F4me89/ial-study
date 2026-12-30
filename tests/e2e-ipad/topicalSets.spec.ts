import type { Page } from "@playwright/test";
import { pairedSet, TOPICAL_BASE, topicalSet, topicalStandIn } from "../fixtures/topical.mjs";
import { fakeClaude, pictures } from "./claude";
import { api, expect, expectStrokes, inkSurface, pencil, test, useTopicalStandIns, wave } from "../e2e/helpers";

test.skip(process.env.IAL_TARGET !== "local", "Only for the iPad-only build.");
test.use({ subject: "physics" });

const NAME = "physics-5-thermal-energy-set-2";
const SET = pairedSet(NAME);
const pdf = async (which: "paper" | "scheme") => (await topicalStandIn(TOPICAL_BASE + SET[which].path))!;

const reading = { lines: [{ part: "", text: "$E = mc\\Delta\\theta$", confidence: "low", note: "" }], diagrams: [], unclear: [], overallConfidence: "low", blank: false };
const feedback = {
  marksAvailable: 7,
  marksAwarded: 5,
  resultLabel: "mostly_correct",
  confidence: "high",
  uncertainty: "",
  levelAwarded: "",
  parts: [],
  whatWasCorrect: ["The right equation."],
  whatWasIncorrect: [],
  marksLost: [{ marks: 2, reason: "The unit is missing." }],
  criteriaApplied: "The mark scheme printed in the set.",
  howToImprove: ["Give the unit."],
  modelAnswer: "",
  examAdvice: [],
  mistakes: [],
  flashcards: [],
};

const opened = (page: Page) => expect(page.getByText("Questions: 0 of 4 marked")).toBeVisible({ timeout: 30_000 });

test("the AI marks a question from a set out of its printed marks, against the mark scheme", async ({ page }) => {
  await useTopicalStandIns(page);
  const asked = await fakeClaude(page, [reading, feedback]);
  await page.goto(`/booklets/${NAME}`);
  await opened(page);
  await page.getByRole("button", { name: /^Question 3, / }).click();
  const mark = page.getByRole("button", { name: "Question 3: Mark" });
  await expect(mark).toBeVisible();
  await page.waitForTimeout(300);
  const at = (await mark.boundingBox())!;
  const pen = await pencil(page);
  await pen.stroke(wave(at.x - 600, at.y + 120));
  await expectStrokes(inkSurface(page, "Page 2"), 1);

  await mark.click();
  const panel = page.getByRole("dialog");
  await expect(panel.getByText("then it marks it against the mark scheme.")).toBeVisible();
  await panel.getByRole("button", { name: "AI marks it" }).click();
  await panel.getByRole("button", { name: "This is what I wrote" }).click({ timeout: 20_000 });
  await expect(panel.getByText("The AI gave 5 out of 7")).toBeVisible({ timeout: 20_000 });
  await expect(panel.getByText("the AI chose the total")).toHaveCount(0);
  await expect(panel.getByText("Marked against the mark scheme printed in the set from Physics & Maths Tutor.")).toBeVisible();
  await expect(panel.getByText("The unit is missing.")).toBeVisible();
  // Question 3 runs over two pages, and so does its answer: two pictures of each.
  expect(asked).toHaveLength(2);
  expect(pictures(asked[1])).toBe(4);
  expect(JSON.stringify(asked[1].messages)).toContain("Mark this answer out of 7.");
  await panel.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("button", { name: "Question 3: 5/7" })).toBeVisible();

  const { latest } = (await api(page, "GET", `/api/booklet?file=${NAME}`)).questions[2];
  expect(latest).toMatchObject({ markedBy: "ai", marksAwarded: 5, marksAvailable: 7 });
  await page.goto(`/attempts/${latest.id}`);
  await page.getByRole("button", { name: "Show the mark scheme" }).click();
  await expect(page.getByAltText("The mark scheme, part 2")).toBeVisible();
});

test("when one of the two PDFs does not arrive, the student is told which one and can add it", async ({ page, errors }) => {
  errors.allow(/Failed to load resource|502|did not return/);
  await useTopicalStandIns(page);
  await page.route(`${TOPICAL_BASE}${SET.scheme.path}`, (route) => route.fulfill({ status: 404, body: "Not found", headers: { "access-control-allow-origin": "*" } }));
  await page.goto(`/booklets/${NAME}?topic=${encodeURIComponent("WPH15:5.3")}`);
  await expect(page.getByText("The set could not be downloaded")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("alert")).toContainText(`physicsandmathstutor.com did not return ${NAME}-mark-scheme.pdf (status 404)`);
  await expect(page.getByText("Still needed: the mark scheme.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Open the mark scheme" })).toHaveAttribute("href", TOPICAL_BASE + SET.scheme.path);
  await expect(page.getByRole("link", { name: "Open the question paper" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Set up downloads" })).toHaveCount(0);

  const input = page.getByLabel("The question paper and the mark scheme");
  await input.setInputFiles({ name: "other.pdf", mimeType: "application/pdf", buffer: (await topicalStandIn(TOPICAL_BASE + topicalSet("physics-4-momentum-set-2").paper.path))! });
  await expect(page.getByRole("alert")).toContainText("That PDF has 9 pages.");
  // A new try to download says how that went, not what was wrong with the upload.
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("alert")).toContainText("did not return");
  // Both at once, in any order and under any name.
  await input.setInputFiles([
    { name: "download (1).pdf", mimeType: "application/pdf", buffer: await pdf("scheme") },
    { name: "download.pdf", mimeType: "application/pdf", buffer: await pdf("paper") },
  ]);
  await opened(page);
  await expect(page.getByText("The set could not be downloaded")).toHaveCount(0);
});

test("a set comes straight from its site even when a relay is saved, and the site is needed only once", async ({ page }) => {
  await useTopicalStandIns(page);
  const relayed: string[] = [];
  await page.route("https://ial-relay.student.workers.dev/**", (route) => {
    relayed.push(route.request().url());
    return route.fulfill({ status: 500, body: "" });
  });
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("ial.local.relay", "https://ial-relay.student.workers.dev"));
  await page.goto(`/booklets/${NAME}`);
  await opened(page);
  expect(relayed).toEqual([]);
  await page.unroute(`${TOPICAL_BASE}**`);
  await page.route(`${TOPICAL_BASE}**`, (route) => route.abort());
  await page.getByRole("button", { name: "Start writing" }).click();
  await expect(page.locator('canvas[aria-label="Page 1"]')).toBeVisible();
  await page.getByRole("button", { name: "Question 1: Mark" }).click();
  await page.getByRole("button", { name: "Show the mark scheme" }).click();
  await expect(page.getByRole("img", { name: /^The mark scheme/ })).toHaveCount(1);
});

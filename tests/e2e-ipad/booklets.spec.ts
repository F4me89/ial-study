import type { Page } from "@playwright/test";
import { MAD_BASE, sampleBooklet } from "../fixtures/booklet.mjs";
import { api, expect, expectStrokes, inkSurface, pencil, test, useBookletStandIn, wave } from "../e2e/helpers";

test.skip(process.env.IAL_TARGET !== "local", "Only for the iPad-only build.");

const CLAUDE = "https://api.anthropic.com/v1/messages";

/** Answers the app's requests to Claude in order, and records them. Nothing is sent to Anthropic. */
async function fakeClaude(page: Page, answers: unknown[]) {
  const asked: any[] = [];
  await page.addInitScript(() => localStorage.setItem("ial.local.ai", JSON.stringify({ ...JSON.parse(localStorage.getItem("ial.local.ai") ?? "{}"), apiKey: "sk-ant-example-1234" })));
  await page.route(CLAUDE + "**", async (route) => {
    const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" };
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers });
    asked.push(route.request().postDataJSON());
    const reply = { id: "msg_1", type: "message", role: "assistant", model: asked.at(-1).model, content: [{ type: "text", text: JSON.stringify(answers.shift()) }], stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 10, output_tokens: 20 } };
    return route.fulfill({ status: 200, contentType: "application/json", headers, body: JSON.stringify(reply) });
  });
  return asked;
}

const pictures = (request: any) => JSON.stringify(request.messages).match(/"type":"image"/g)?.length ?? 0;

const reading = (confidence: string) => ({ lines: [{ part: "", text: "$y = x + 5$", confidence, note: "" }], diagrams: [], unclear: [], overallConfidence: confidence, blank: false });
const feedback = {
  marksAvailable: 4,
  marksAwarded: 3,
  resultLabel: "mostly_correct",
  confidence: "high",
  uncertainty: "",
  levelAwarded: "",
  parts: [],
  whatWasCorrect: ["The line crosses both axes in the right places."],
  whatWasIncorrect: [],
  marksLost: [{ marks: 1, reason: "The axes have no labels." }],
  criteriaApplied: "The booklet's worked solution.",
  howToImprove: ["Label the axes."],
  modelAnswer: "",
  examAdvice: [],
  mistakes: [],
  flashcards: [],
};

async function openQuestion(page: Page, n: number) {
  await page.goto("/booklets/integration_by_parts?topic=WMA14%3A6");
  await expect(page.getByText("Questions: 0 of 4 marked")).toBeVisible({ timeout: 30_000 });
  await page.getByRole("button", { name: new RegExp(`^Question ${n}, `) }).click();
  const mark = page.getByRole("button", { name: `Question ${n}: Mark` });
  await expect(mark).toBeVisible();
  await page.waitForTimeout(300);
  return mark;
}

test("the AI reads the working for one question and marks it against the booklet's solution", async ({ page }) => {
  await useBookletStandIn(page);
  const asked = await fakeClaude(page, [reading("low"), feedback]);
  const mark = await openQuestion(page, 2);
  const at = (await mark.boundingBox())!;
  const pen = await pencil(page);
  await pen.stroke(wave(at.x - 600, at.y + 120));
  await expectStrokes(inkSurface(page, "Page 2"), 1);

  await mark.click();
  const panel = page.getByRole("dialog");
  await panel.getByRole("button", { name: "AI marks it" }).click();
  // Unsure of the writing: it asks before it marks.
  await expect(panel.getByText("The AI was not sure about some of your handwriting.")).toBeVisible({ timeout: 20_000 });
  expect(asked).toHaveLength(1);
  expect(pictures(asked[0])).toBeGreaterThanOrEqual(1);
  if (process.env.SHOT_MAD_AI) await page.screenshot({ path: process.env.SHOT_MAD_AI.replace(".png", "-review.png") });
  await panel.getByRole("button", { name: "This is what I wrote" }).click();
  await expect(panel.getByText("The AI gave 3 out of 4")).toBeVisible({ timeout: 20_000 });
  await expect(panel.getByText("This is AI-generated feedback, not official examiner marking.")).toBeVisible();
  await expect(panel.getByText("The axes have no labels.")).toBeVisible();
  if (process.env.SHOT_MAD_AI) await page.screenshot({ path: process.env.SHOT_MAD_AI });
  // The question, the student's working, the printed answers and both pictures of the solution.
  expect(asked).toHaveLength(2);
  expect(pictures(asked[1])).toBe(5);

  // Both marks are kept, and the newer one counts.
  await panel.getByRole("button", { name: "Right", exact: true }).click();
  await expect(panel.getByText("Yours is newer, so it counts towards your progress.")).toBeVisible();
  await panel.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("button", { name: "Question 2: Right" })).toBeVisible();
  const q = (await api(page, "GET", "/api/booklet?file=standard_topics/integration/integration_by_parts.pdf")).questions[1];
  expect(q.latest).toMatchObject({ selfMark: "right", markedBy: "student", marksAwarded: 3, marksAvailable: 4, score: 1 });
});

test("a typed answer is marked while the student moves on, and a failure can be retried", async ({ page, errors }) => {
  errors.allow(/did not match the expected format|502/);
  await useBookletStandIn(page);
  const asked = await fakeClaude(page, ["not feedback", feedback]);
  const mark = await openQuestion(page, 1);
  await mark.click();
  const panel = page.getByRole("dialog");
  await expect(panel.getByRole("button", { name: "AI marks it" })).toBeDisabled();
  await panel.getByRole("button", { name: "Type an answer" }).click();
  await panel.getByLabel("Typed answer").fill("The gradient is $9 / 3 = 3$.");
  await panel.getByRole("button", { name: "AI marks it" }).click();
  await panel.getByRole("button", { name: "Close" }).click();
  const failed = page.getByRole("button", { name: "Question 1: Not marked" });
  await expect(failed).toBeVisible({ timeout: 30_000 });
  await failed.click();
  await expect(panel.getByRole("alert")).toContainText("did not match the expected format");
  await panel.getByRole("button", { name: "Try the AI again" }).click();
  await expect(panel.getByText("The AI gave 3 out of 4")).toBeVisible({ timeout: 20_000 });
  expect(asked).toHaveLength(2);
  // Typed answers are marked as they are, so there is no handwriting to read first.
  expect(JSON.stringify(asked[1].messages)).toContain("9 / 3 = 3");
  await expect(page.getByRole("button", { name: "Question 1: 3/4" })).toBeAttached();
});

test("when the booklet cannot be downloaded, the student is told why and can add the PDF", async ({ page, errors }) => {
  errors.allow(/Failed to load resource|502|CORS policy|ERR_FAILED|does not let an app read/);
  // As Safari sees it: the file arrives without permission for the app to read it.
  await page.route(`${MAD_BASE}/**`, async (route) => route.fulfill({ status: 200, contentType: "application/pdf", headers: { "access-control-allow-origin": "https://another-site.example" }, body: await sampleBooklet() }));
  await page.goto("/booklets/surds");
  await expect(page.getByText("The booklet could not be downloaded")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("link", { name: "Open on madasmaths.com" })).toHaveAttribute("href", `${MAD_BASE}/basic_topics/various/surds.pdf`);
  if (process.env.SHOT_MAD_AI) await page.screenshot({ path: process.env.SHOT_MAD_AI.replace(".png", "-failed.png") });
  await page.getByLabel("The booklet's PDF").setInputFiles({ name: "surds.pdf", mimeType: "application/pdf", buffer: await sampleBooklet({ title: "SURDS" }) });
  await expect(page.getByText("Questions: 0 of 4 marked")).toBeVisible({ timeout: 20_000 });

  // With a relay the next one downloads by itself.
  const RELAY = "https://ial-relay.student.workers.dev";
  const through: string[] = [];
  await page.route(`${RELAY}/**`, async (route) => {
    through.push(new URL(route.request().url()).pathname);
    return route.fulfill({ status: 200, contentType: "application/pdf", body: await sampleBooklet({ title: "INDICES" }), headers: { "access-control-allow-origin": "*" } });
  });
  await page.evaluate((r) => localStorage.setItem("ial.local.relay", r), RELAY);
  await page.goto("/booklets/indices_practice");
  await expect(page.getByText("Questions: 0 of 4 marked")).toBeVisible({ timeout: 20_000 });
  expect(through).toEqual(["/madasmaths/archive/maths_booklets/basic_topics/various/indices_practice.pdf"]);
});

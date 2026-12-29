import { PEARSON_BASE, standInFor } from "../fixtures/pearsonStandIns.mjs";
import { api, expect, expectServerStrokes, expectStrokes, inkSurface, pencil, scrollToTop, test, usePearsonStandIns, wave } from "./helpers";

// Pearson's papers, mark schemes and examiner reports are built in. The PDFs themselves are
// generated stand-ins here, so the test never depends on Pearson's website.

test("official papers are built in: read a question and its mark scheme, then answer by hand and by typing", async ({ page }) => {
  await usePearsonStandIns(page);

  // Past papers: Pearson's papers for the unit, each with its mark scheme and examiner report.
  await page.goto("/papers?unit=WMA11");
  const resources = await api<any[]>(page, "GET", "/api/resources?unitId=WMA11");
  const paper = resources.find((r) => r.kind === "question_paper" && r.catalogueKey && r.markSchemeId && r.examinerReportId);
  expect(paper, "a WMA11 paper with a mark scheme and an examiner report").toBeTruthy();
  const row = page.locator("li").filter({ has: page.getByRole("link", { name: paper.title }) }).first();
  await expect(row.getByRole("link", { name: "Mark scheme", exact: true })).toBeVisible();
  await expect(row.getByRole("link", { name: "Examiner report", exact: true })).toBeVisible();
  await expect(row.getByText("Downloads when opened")).toBeVisible();

  // Opening the paper downloads it once; after that it is kept.
  await row.getByRole("link", { name: paper.title }).click();
  await page.waitForURL(`**/papers/${paper.id}`);
  await expect(page.getByText("Official, from Pearson")).toBeVisible();
  await expect(page.locator('canvas[aria-label="Page 1"]').first()).toBeVisible({ timeout: 20_000 });
  // The iPad-only version writes its database to the device within a second.
  await page.waitForTimeout(1500);
  await page.goto("/papers?unit=WMA11");
  await expect(page.locator("li").filter({ has: page.getByRole("link", { name: paper.title }) }).first().getByText("On this device")).toBeVisible();

  // Question bank: the paper's questions are there, filed under specification topics.
  const listed = await api(page, "GET", `/api/questions?resourceId=${paper.id}`);
  expect(listed.total).toBeGreaterThan(3);
  let question: any = null;
  for (const q of listed.questions) {
    const detail = await api(page, "GET", `/api/questions/${q.id}`);
    if (detail.markScheme?.pageStart && detail.examinerReport?.pageStart && q.topicId) {
      question = detail;
      break;
    }
  }
  expect(question, "a question with mark scheme and examiner report pages").toBeTruthy();
  const { question: q, markScheme, examinerReport } = question;
  expect(q.source).toBe("official");

  await page.goto(`/questions/${q.id}`);
  await expect(page.locator("h1").first()).toHaveText(q.title);
  await expect(page.getByText("Official question paper")).toBeVisible();
  await expect(page.locator(`canvas[aria-label="Page ${q.pageStart}"]`).first()).toBeVisible({ timeout: 20_000 });

  await page.getByRole("button", { name: "View the official mark scheme" }).click();
  await expect(page.getByText("Official mark scheme", { exact: true })).toBeVisible();
  await expect(page.locator(`canvas[aria-label="Page ${markScheme.pageStart}"]`).first()).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: "View the examiner report" }).click();
  await expect(page.getByText("Examiner report", { exact: true })).toBeVisible();
  // The tips need the AI, which is off here.
  await expect(page.getByRole("button", { name: "Examiner tips" })).toBeDisabled();

  // Answer in the workspace: the printed question pages, then a lined page to write on.
  await page.getByRole("button", { name: "Answer by hand" }).first().click();
  await page.getByRole("dialog").getByRole("button", { name: "Open the workspace" }).click();
  await page.waitForURL(/\/workspace\/[^/]+$/);
  const documentId = page.url().split("/workspace/")[1];
  await expect(page.locator(`section[aria-label="Q${q.questionNumber} p.${q.pageStart}"] canvas`)).toHaveCount(1);

  const answer = inkSurface(page, `Answer: Q${q.questionNumber}`);
  const box = await scrollToTop(answer);
  const pen = await pencil(page);
  await pen.stroke(wave(box.x + 60, box.y + 140));
  await pen.stroke(wave(box.x + 60, box.y + 180));
  await expectStrokes(answer, 2);
  await expectServerStrokes(page, documentId, 2);

  // The answer can be handwritten, typed, or both.
  await page.getByRole("button", { name: "Finish", exact: true }).click();
  const submit = page.getByRole("dialog");
  await expect(submit.getByRole("checkbox", { name: `Submit Question ${q.questionNumber}: ${q.title}` })).toBeChecked();
  await submit.getByRole("button", { name: "Type an answer" }).click();
  const typed = "The gradient of the tangent is 2x - 3, so at x = 4 it is 5.";
  await submit.getByLabel(`Typed answer for Question ${q.questionNumber}`).fill(typed);
  await expect(submit).toContainText("writing on 1 page");
  await expect(submit).toContainText("and a typed answer");
  await submit.getByRole("button", { name: "Submit 1 answer and finish" }).click();
  await page.waitForURL(/\/submitted$/, { timeout: 30_000 });
  await expect(page.getByText("AI is not configured: your answers are saved")).toBeVisible();

  const attempts = await api(page, "GET", `/api/attempts?documentId=${documentId}`);
  expect(attempts).toHaveLength(1);
  const saved = await api(page, "GET", `/api/attempts/${attempts[0].id}`);
  expect(saved.attempt.typedAnswer).toBe(typed);
  expect(saved.attempt.questionId).toBe(q.id);
});

test("typed answers to official questions need no workspace", async ({ page }) => {
  await usePearsonStandIns(page);
  await page.goto("/questions");
  const listed = await api(page, "GET", "/api/questions?unitId=WBS11&source=official&limit=1");
  const q = listed.questions[0];
  expect(q, "an official Business question").toBeTruthy();
  await page.goto(`/questions/${q.id}`);
  await page.getByRole("button", { name: "Type an answer" }).click();
  await page.getByPlaceholder("Write your answer.").fill("Price elasticity of demand measures how much demand responds to a change in price.");
  await page.getByRole("button", { name: "Save answer" }).click();
  await expect.poll(async () => (await api(page, "GET", `/api/questions/${q.id}`)).attempts.length).toBe(1);
});

test("when Pearson cannot be reached, the PDF can be uploaded instead", async ({ page, errors }) => {
  test.skip(process.env.IAL_TARGET !== "local", "The iPad build downloads in the page, where the connection can be blocked.");
  errors.allow(/Failed to load resource|502|could not reach Pearson/);
  await page.route(`${PEARSON_BASE}/**`, (route) => route.abort("internetdisconnected"));
  await page.goto("/");
  const listed = await api(page, "GET", "/api/resources?unitId=WDM11");
  const paper = listed.find((r: any) => r.kind === "question_paper" && r.catalogueKey);
  await page.goto(`/papers/${paper.id}`);
  await expect(page.getByText(/could not reach Pearson's website/).first()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("link", { name: "Open it on Pearson's website" })).toHaveAttribute("href", /qualifications\.pearson\.com/);

  const file = await api(page, "GET", `/api/files/${paper.fileId}/info`);
  const bytes = await standInFor(file.sourceUrl);
  await page.getByTestId("pearson-upload-input").setInputFiles({ name: file.name, mimeType: "application/pdf", buffer: Buffer.from(bytes!) });
  await expect(page.locator('canvas[aria-label="Page 1"]').first()).toBeVisible({ timeout: 20_000 });
  expect((await api(page, "GET", `/api/files/${paper.fileId}/info`)).stored).toBe(true);
});

test("a relay makes papers load when the browser may not read Pearson's replies", async ({ page, errors }) => {
  test.skip(process.env.IAL_TARGET !== "local", "Only the iPad build downloads in the page.");
  errors.allow(/Failed to load resource|502|400|CORS policy|did not let the app read|did not answer/);
  const RELAY = "https://ial-relay.student.workers.dev";
  // Pearson as Safari sees it: the file arrives without permission for the app to read it.
  // (Playwright adds the permission itself when a reply has none, so this one names another site.)
  await page.route(`${PEARSON_BASE}/**`, async (route) => route.fulfill({ status: 200, contentType: "application/pdf", headers: { "access-control-allow-origin": "https://another-site.example" }, body: Buffer.from((await standInFor(route.request().url()))!) }));
  await page.route(`${RELAY}/**`, async (route) => {
    const bytes = await standInFor(PEARSON_BASE + new URL(route.request().url()).pathname);
    return route.fulfill({ status: 200, contentType: "application/pdf", body: Buffer.from(bytes!), headers: { "access-control-allow-origin": "*" } });
  });
  await page.goto("/");
  const listed = await api(page, "GET", "/api/resources?unitId=WDM11");
  const paper = listed.find((r: any) => r.kind === "question_paper" && r.catalogueKey);
  await page.goto(`/papers/${paper.id}`);
  await expect(page.getByText(/Safari did not let the app read/).first()).toBeVisible({ timeout: 20_000 });
  await page.getByRole("link", { name: "Set up paper downloads" }).click();
  await expect(page.getByRole("link", { name: "Cloudflare setup page" })).toHaveAttribute("href", /^https:\/\/deploy\.workers\.cloudflare\.com\/\?url=/);
  await page.getByLabel("Relay address").fill(`${RELAY}/`);
  await page.getByRole("button", { name: "Check and save" }).click();
  await expect(page.getByText(`Papers download through ${RELAY}.`)).toBeVisible();
  await expect(page.getByText(/^It works\./)).toBeVisible();
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT });
  await page.goto(`/papers/${paper.id}`);
  await expect(page.locator('canvas[aria-label="Page 1"]').first()).toBeVisible({ timeout: 20_000 });
});

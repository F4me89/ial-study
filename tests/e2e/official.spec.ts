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
  await expect(page.getByText("AI marking reads these pages too.")).toBeVisible();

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
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  const submit = page.getByRole("dialog");
  await expect(submit.getByRole("checkbox", { name: `Submit Question ${q.questionNumber}: ${q.title}` })).toBeChecked();
  await submit.getByRole("button", { name: "Type an answer" }).click();
  const typed = "The gradient of the tangent is 2x - 3, so at x = 4 it is 5.";
  await submit.getByLabel(`Typed answer for Question ${q.questionNumber}`).fill(typed);
  await expect(submit).toContainText("writing on 1 page");
  await expect(submit).toContainText("and a typed answer");
  await submit.getByRole("button", { name: /^Submit 1 answer/ }).click();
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

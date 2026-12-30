import { api, expect, inkSurface, expectStrokes, pencil, scrollToTop, test, usePearsonStandIns, wave } from "./helpers";

// Each subject added after the first five, used the way a student would: shown in Settings, then
// its topics, flashcards, practice, a timed paper and progress. Nothing here asks the AI.

interface Added {
  name: string;
  units: string[];
  /** The unit and topic to use, a phrase from the topic's specification points, and the time of its paper. */
  unit: string;
  topic: string;
  point: string | RegExp;
  /** The title of the topic's cheat sheet. */
  sheet: string;
  /** A link to questions on the topic on another site, where one was found. */
  link?: string;
  minutes: number;
  /** The set texts or options to pick in each unit: the list's label and the choice. */
  options?: [string, string][];
}

const ADDED: Added[] = [
  { name: "Chemistry", units: ["Unit 1", "Unit 2", "Unit 3", "Unit 4", "Unit 5", "Unit 6"], unit: "WCH14", topic: "WCH14:14.17", point: "What a buffer solution is.", sheet: "Buffers", link: "Acid-base equilibria (Save My Exams)", minutes: 105 },
  { name: "Physics", units: ["Unit 1", "Unit 2", "Unit 3", "Unit 4", "Unit 5", "Unit 6"], unit: "WPH12", topic: "WPH12:2.4.75", point: "The principles, and calculating potential differences and resistances.", sheet: "Potential dividers", link: "Resistance, resistivity and potential dividers (Save My Exams)", minutes: 90 },
  {
    name: "English Literature",
    units: ["Unit 1", "Unit 2", "Unit 3", "Unit 4"],
    unit: "WET04",
    topic: "WET04:RO.6",
    point: "Ode to a Nightingale",
    sheet: "John Keats",
    minutes: 120,
    options: [
      ["Unit 1 prose text", "Purple Hibiscus"],
      ["Unit 2 pre-1900 play", "Othello"],
      ["Unit 2 post-1900 play", "Top Girls"],
      ["Unit 3 prose text 1", "Heart of Darkness"],
      ["Unit 3 prose text 2", "A Passage to India"],
      ["Unit 4 play by Shakespeare", "King Lear"],
      ["Unit 4 poetry movement", "Romantic"],
    ],
  },
  { name: "German", units: ["Unit 2", "Unit 4"], unit: "WGN04", topic: "WGN04:BA.1", point: "how they change and how they treat each other", sheet: "Barbara: characters and themes", minutes: 105, options: [["Unit 4 topic, text or film", "Barbara"]] },
  { name: "French", units: ["Unit 2", "Unit 4"], unit: "WFR04", topic: "WFR04:ML.2", point: "The main themes and what the director says about them.", sheet: "Monsieur Lazhar: characters and themes", minutes: 105, options: [["Unit 4 topic, text or film", "Monsieur Lazhar"]] },
  {
    name: "Geography",
    units: ["Unit 1", "Unit 2", "Unit 3", "Unit 4"],
    unit: "WGE03",
    topic: "WGE03:3.6.2",
    point: "Economic water scarcity, level of development and the local price of water.",
    sheet: "Water insecurity",
    link: "UK A level: Water insecurity (Save My Exams)",
    minutes: 120,
    options: [
      ["Unit 3 section B topic", "Water Conflicts"],
      ["Unit 3 section C topic", "Superpower Geographies"],
      ["Unit 4 option", "Human Health and Disease"],
    ],
  },
];

for (const s of ADDED) {
  test(`${s.name} works from Settings to progress`, async ({ page }) => {
    test.slow();
    await usePearsonStandIns(page);

    // Hidden at first: the switcher does not offer it until it is turned on.
    await page.goto("/settings");
    const switcher = page.getByRole("button", { name: /^Subject: / });
    await switcher.click();
    await expect(page.getByRole("menuitemradio", { name: "History" })).toBeVisible();
    await expect(page.getByRole("menuitemradio", { name: s.name, exact: true })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await page.getByRole("switch", { name: `Show ${s.name}` }).click();
    await switcher.click();
    await page.getByRole("menuitemradio", { name: s.name, exact: true }).click();
    await expect(switcher).toHaveAccessibleName(`Subject: ${s.name}. Change subject`);

    // Set texts and options are the student's choice, so nothing is picked at first.
    if (s.options) {
      await page.goto("/topics");
      await page.getByRole("button", { name: "Units and exam dates" }).click();
      const dialog = page.getByRole("dialog");
      for (const [label, choice] of s.options) {
        const list = dialog.getByRole("combobox", { name: label, exact: true });
        await expect(list).toBeEnabled();
        await expect(list).toHaveValue("");
        const value = await list.locator("option", { hasText: choice }).first().getAttribute("value");
        await list.selectOption(value);
        await expect(list).toHaveValue(value!);
      }
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(0);
    }

    // Topics and the topic page: the cheat sheet, with the specification's own points one tap away.
    await page.goto("/topics");
    for (const u of s.units) await expect(page.getByText(u, { exact: true }).first()).toBeVisible();
    await page.goto(`/topics/${encodeURIComponent(s.topic)}`);
    await expect(page.getByRole("tab", { name: "Cheat sheet" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("heading", { name: s.sheet, exact: true })).toBeVisible();
    await expect(page.locator(".cheat-sheet")).toBeVisible();
    expect(await page.locator(".cheat-sheet").evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
    await page.getByRole("button", { name: /^Specification points/ }).click();
    await expect(page.getByText(s.point).first()).toBeVisible();

    // Flashcards.
    await page.getByRole("tab", { name: /^Flashcards/ }).click();
    await page.getByRole("link", { name: "Review this topic" }).click();
    await page.getByRole("button", { name: /Show answer/ }).click();
    await page.getByRole("button", { name: /^Easy/ }).click();
    const { cards } = await api(page, "GET", `/api/flashcards?topicId=${encodeURIComponent(s.topic)}`);
    if (cards.length > 1) await expect(page.getByText(new RegExp(`^${cards.length - 1} cards? left · 1 reviewed$`))).toBeVisible();

    // Practice with Pearson's questions on the topic.
    await page.goto(`/topics/${encodeURIComponent(s.topic)}?tab=questions`);
    await expect(page.getByRole("button", { name: "Practise this topic" })).toBeVisible();
    if (s.link) await expect(page.getByRole("link", { name: s.link, exact: true })).toHaveAttribute("href", /^https:\/\/www\.savemyexams\.com\//);
    else await expect(page.getByText("On other sites:")).toHaveCount(0);
    await page.getByRole("button", { name: "Practise this topic" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Open in workspace" }).click();
    await page.waitForURL(/\/workspace\/[^/]+$/);
    const practice = await api(page, "GET", `/api/documents/${page.url().split("/workspace/")[1]}`);
    expect(practice.questions.length).toBeGreaterThan(0);
    for (const q of practice.questions) expect([q.source, q.unitId]).toEqual(["official", s.unit]);

    // A timed paper, answered by hand and handed in.
    await page.goto(`/papers?unit=${s.unit}`);
    await expect(page.getByRole("radio")).toHaveText(s.units);
    const resources = await api<any[]>(page, "GET", `/api/resources?unitId=${s.unit}`);
    const paper = resources.find((r) => r.kind === "question_paper" && r.markSchemeId && r.examinerReportId)!;
    await page.getByRole("link", { name: paper.title }).first().click();
    await expect(page.getByText("Official, from Pearson")).toBeVisible();
    await page.getByRole("button", { name: `Timed, ${s.minutes} minutes` }).click();
    await page.waitForURL(/\/workspace\/[^/]+$/);
    await expect(page.getByText("Timed examination").first()).toBeVisible();
    const paperDoc = await api(page, "GET", `/api/documents/${page.url().split("/workspace/")[1]}`);
    const first = paperDoc.questions[0];
    const surface = inkSurface(page, `Page ${first.pageStart}`);
    const box = await scrollToTop(surface);
    const pen = await pencil(page);
    await pen.stroke(wave(box.x + 70, box.y + 200));
    await expectStrokes(surface, 1);
    await page.getByRole("button", { name: "Finish paper" }).click();
    // Several questions can share the first page. Then the app asks which of them the writing answers.
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("checkbox").first().check();
    await dialog.getByRole("button", { name: /^Submit \d+ answers? and finish$/ }).click();
    await expect(page.getByText("Submitted under exam conditions, with no help from the tutor.")).toBeVisible({ timeout: 30_000 });

    // Progress and home speak about this subject only.
    await page.goto("/progress");
    await expect(page.getByRole("heading", { name: "Progress", level: 1 })).toBeVisible();
    const id = await page.evaluate(() => localStorage.getItem("ui.subjectId"));
    const progress = await api<any[]>(page, "GET", `/api/progress?subjectId=${id}`);
    expect(new Set(progress.map((u) => u.shortCode ?? u.unitId)).size).toBe(s.units.length);
    await page.goto("/");
    await expect(switcher).toHaveAccessibleName(`Subject: ${s.name}. Change subject`);
    await expect(page.getByText("Pure Mathematics")).toHaveCount(0);

    // Leave the shared account of the server build as it was.
    await api(page, "PATCH", "/api/settings", { "study.visibleSubjects": ["mathematics", "further-mathematics", "history", "business", "biology"], "study.subject": "mathematics" });
    if (s.options) for (const u of progress) await api(page, "PATCH", `/api/units/${u.unitId}`, { selectedOption: null });
  });
}

test("an option shows its own topics, on its page and in a study session", async ({ page }) => {
  // The code of an option doesn't lead to the codes of its topics: 4.3.1 belongs to option 1, not to option 4.
  await page.goto("/topics/WGE04%3A4");
  await expect(page.getByRole("heading", { name: /Human Health and Disease/ }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Disease, mortality and healthcare/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Managing health risks/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Tectonic processes/ })).toHaveCount(0);
  await page.goto("/topics/WGE03%3AB1");
  await expect(page.getByRole("button", { name: /Energy supply, demand and security|3\.5\.1/ }).first()).toBeVisible();

  // Links to other sites: a set text shows its own page, an option of History the pages of all its topics.
  const elsewhere = page.locator("p", { hasText: "On other sites:" }).getByRole("link");
  for (const [topic, count, name] of [
    ["WET04:HA", 1, "UK A level, OCR: Hamlet (Save My Exams)"],
    ["WHI02:1C", 5, "UK A level: What explains the fall of the USSR (Save My Exams)"],
  ] as const) {
    await page.goto(`/topics/${encodeURIComponent(topic)}?tab=questions`);
    await expect(elsewhere).toHaveCount(count);
    await expect(elsewhere.filter({ hasText: name })).toBeVisible();
  }

  // In History the topics of an option have subtopics of their own.
  for (const [subjectId, unitId, option, shown, hidden] of [
    ["geography", "WGE03", "B1", "3.5.1", "3.6.1"],
    ["history", "WHI01", "1A", "1A.1.1", "1B.1.1"],
  ]) {
    const session = await api(page, "POST", "/api/sessions", { mode: "learn", subjectId, unitIds: [unitId], topicIds: [`${unitId}:${option}`] });
    await page.goto(`/sessions/${session.id}`);
    await expect(page.getByRole("link", { name: ` ${shown} ` })).toBeVisible();
    await expect(page.getByRole("link", { name: ` ${hidden} ` })).toHaveCount(0);
    await api(page, "POST", `/api/sessions/${session.id}/end`);
  }
});

test("every subject has its own colour in Settings", async ({ page }) => {
  await page.goto("/settings");
  const rows = page.locator("li").filter({ has: page.getByRole("switch", { name: /^Show / }) });
  await expect(rows.first()).toBeVisible();
  const colours = await rows.evaluateAll((all) => all.map((li) => getComputedStyle(li.querySelector("span")!).backgroundColor));
  expect(colours.length).toBeGreaterThan(5);
  expect(colours).not.toContain("rgba(0, 0, 0, 0)");
  expect(new Set(colours).size).toBe(colours.length);
});

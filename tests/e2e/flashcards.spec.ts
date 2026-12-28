import { api, expect, test } from "./helpers";

test.use({ subject: "further-mathematics" });

test("create a card, refuse a duplicate, then review it", async ({ page }) => {
  await page.goto("/flashcards");
  await page.getByRole("button", { name: "New card", exact: true }).click();
  let dialog = page.getByRole("dialog");
  await dialog.getByLabel("Unit").selectOption("WME02");
  await dialog.getByLabel("Front").fill("State the work-energy principle");
  await dialog.getByLabel("Back").fill("Work done by the resultant force equals the change in kinetic energy.");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toHaveCount(0);

  await page.getByRole("button", { name: "New card", exact: true }).click();
  dialog = page.getByRole("dialog");
  await dialog.getByLabel("Unit").selectOption("WME02");
  await dialog.getByLabel("Front").fill("State the **work-energy** principle.");
  await dialog.getByLabel("Back").fill("Same card again");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog.getByText("A card with the same or a very similar front already exists in this unit")).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();

  const list = await api(page, "GET", "/api/flashcards?unitId=WME02");
  const cards = list.cards ?? list.items ?? list;
  expect(cards.filter((c: any) => /work-energy/.test(c.front))).toHaveLength(1);

  await page.goto("/flashcards/review?kind=unit&unitIds=WME02");
  await expect(page.getByText("State the work-energy principle")).toBeVisible();
  await page.getByRole("button", { name: /Show answer/ }).click();
  await expect(page.getByText("Work done by the resultant force equals the change in kinetic energy.")).toBeVisible();
  await page.getByRole("button", { name: /^Good/ }).click();

  // A new card comes back after a short learning step, not straight away.
  await expect(page.getByRole("heading", { name: "Still learning" })).toBeVisible();
  await expect(page.getByText(/The card you are learning comes back in \d+ minutes?/)).toBeVisible();
  await page.getByRole("button", { name: "Review now" }).click();
  await expect(page.getByText("State the work-energy principle")).toBeVisible();
  await page.keyboard.press("Space");
  await page.keyboard.press("3");
  await expect(page.getByRole("heading", { name: "Review finished" })).toBeVisible();
  await expect(page.getByText("You reviewed 1 card")).toBeVisible();

  const history = await api(page, "GET", "/api/history?subjectId=further-mathematics&limit=10");
  expect(history.some((e: any) => e.type === "flashcard.reviewed")).toBe(true);
});

test("a review opened again shows the cards as they are now, not as they were", async ({ page }) => {
  const add = (front: string, back: string) => api(page, "POST", "/api/flashcards", { unitId: "WST02", front, back });
  await add("What does the Poisson parameter equal?", "Both the mean and the variance.");
  await page.goto("/flashcards");
  // Reviews are opened by tapping, so the page is never reloaded and its cache stays.
  const openReview = async () => {
    await page.getByRole("button", { name: /^Daily review/ }).tap();
    await page.waitForURL(/\/flashcards\/review/);
  };
  const leave = () => page.getByRole("link", { name: "Flashcards", exact: true }).first().click();

  await openReview();
  await expect(page.getByText("What does the Poisson parameter equal?")).toBeVisible();
  await page.getByRole("button", { name: /Show answer/ }).tap();
  await page.getByRole("button", { name: /^Easy/ }).tap();
  await expect(page.getByRole("heading", { name: "Review finished" })).toBeVisible();

  // Rated Easy, the card is not due for days. It must not come back.
  await leave();
  await openReview();
  await expect(page.getByText("Nothing to review here")).toBeVisible();
  await expect(page.getByText("What does the Poisson parameter equal?")).toHaveCount(0);

  // A card made after the empty review shows up in the next one.
  await leave();
  await add("When can a binomial be approximated by a Poisson?", "When n is large and p is small.");
  await openReview();
  await expect(page.getByText("When can a binomial be approximated by a Poisson?")).toBeVisible();

  // Edited, suspended and deleted cards.
  const { cards } = await api(page, "GET", "/api/flashcards?unitId=WST02");
  const second = cards.find((c: any) => /binomial/.test(c.front));
  await leave();
  await api(page, "PATCH", `/api/flashcards/${second.id}`, { front: "State when a Poisson can replace a binomial." });
  await openReview();
  await expect(page.getByText("State when a Poisson can replace a binomial.")).toBeVisible();
  await leave();
  await api(page, "PATCH", `/api/flashcards/${second.id}`, { suspended: true });
  await openReview();
  await expect(page.getByText("Nothing to review here")).toBeVisible();
  await leave();
  await api(page, "PATCH", `/api/flashcards/${second.id}`, { suspended: false });
  await openReview();
  await expect(page.getByText("State when a Poisson can replace a binomial.")).toBeVisible();
  await leave();
  await api(page, "DELETE", `/api/flashcards/${second.id}`);
  await openReview();
  await expect(page.getByText("Nothing to review here")).toBeVisible();
});

test("the whole flashcard flow by touch: create, edit, rate, requeue, suspend, resume and delete", async ({ page, errors }) => {
  errors.allow(/404/);
  await page.goto("/flashcards");
  const card = page.getByRole("region", { name: "Card" });
  const create = async (front: string, back: string) => {
    await page.getByRole("button", { name: "New card", exact: true }).tap();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Unit").selectOption("WFM01");
    await dialog.getByLabel("Front").fill(front);
    await dialog.getByLabel("Back").fill(back);
    await dialog.getByRole("button", { name: "Save" }).tap();
    await expect(dialog).toHaveCount(0);
  };
  await create("What is the modulus of 3 + 4i?", "5");
  await create("What is the conjugate of 2 - i?", "2 + i");
  await expect(page.getByText("What is the conjugate of 2 - i?")).toBeVisible();

  await page.getByRole("button", { name: /^Daily review/ }).tap();
  await page.waitForURL(/\/flashcards\/review/);
  await expect(card.getByText("What is the modulus of 3 + 4i?")).toBeVisible();

  // Edited during the review: the change shows at once.
  await page.getByRole("button", { name: "Edit", exact: true }).tap();
  const editor = page.getByRole("dialog");
  await editor.getByLabel("Front").fill("Find the modulus of 3 + 4i.");
  await editor.getByRole("button", { name: "Save" }).tap();
  await expect(card.getByText("Find the modulus of 3 + 4i.")).toBeVisible();

  // Forgotten: it goes behind the other card, not away.
  await page.getByRole("button", { name: /Show answer/ }).tap();
  await page.getByRole("button", { name: /^Again/ }).tap();
  await expect(card.getByText("What is the conjugate of 2 - i?")).toBeVisible();
  await expect(page.getByText("2 cards left")).toBeVisible();

  // Suspended from the review: it leaves the queue, and only the forgotten card is left.
  await page.getByRole("button", { name: "Suspend", exact: true }).tap();
  await expect(page.getByRole("heading", { name: "Still learning" })).toBeVisible();
  await page.getByRole("button", { name: "Review now" }).tap();
  await expect(card.getByText("Find the modulus of 3 + 4i.")).toBeVisible();
  await expect(page.getByRole("button", { name: /Show answer/ })).toBeVisible();
  await expect(async () => {
    await page.getByRole("button", { name: /Show answer/ }).tap({ timeout: 500 });
    await expect(page.getByRole("button", { name: /^Easy/ })).toBeVisible({ timeout: 500 });
  }).toPass();
  await page.getByRole("button", { name: /^Easy/ }).tap();
  await expect(page.getByText("You reviewed 1 card")).toBeVisible();

  // Resumed on the Flashcards page, it is back in the next review.
  await page.getByRole("link", { name: "Back to flashcards" }).tap();
  const row = page.getByRole("listitem").filter({ hasText: "What is the conjugate of 2 - i?" });
  await expect(row.getByText("suspended")).toBeVisible();
  await row.getByRole("button", { name: "Resume" }).tap();
  await expect(row.getByText("suspended")).toHaveCount(0);
  await page.getByRole("button", { name: /^Daily review/ }).tap();
  await page.waitForURL(/\/flashcards\/review/);
  await expect(card.getByText("What is the conjugate of 2 - i?")).toBeVisible();

  // Deleted on another screen while the review is open: rating it moves on instead of getting stuck.
  const { cards } = await api(page, "GET", "/api/flashcards?unitId=WFM01");
  await api(page, "DELETE", `/api/flashcards/${cards.find((c: any) => /conjugate/.test(c.front)).id}`);
  await page.getByRole("button", { name: /Show answer/ }).tap();
  await page.getByRole("button", { name: /^Good/ }).tap();
  await expect(page.getByText("Nothing to review here")).toBeVisible();
});

import type { Page } from "@playwright/test";
import { api, expect, test } from "./helpers";

test.use({ subject: "further-mathematics" });

/** Puts the built-in cards of a topic aside, so a review of it holds only the cards the test makes. */
async function withoutBuiltIn(page: Page, topicId: string) {
  const { cards } = await api(page, "GET", `/api/flashcards?topicId=${topicId}&source=built_in&limit=100`);
  expect(cards.length).toBeGreaterThan(0);
  for (const c of cards) await api(page, "PATCH", `/api/flashcards/${c.id}`, { suspended: true });
}

test("every topic comes with flashcards, ready to review", async ({ page }) => {
  await page.goto("/flashcards");
  await expect(page.getByText(/^\d+ new cards to learn today$/)).toBeVisible();
  await page.goto("/");
  await expect(page.getByText(/^\d+ new cards to learn$/)).toBeVisible();

  await page.goto(`/topics/${encodeURIComponent("WFM03:1.1")}`);
  await page.getByRole("tab", { name: /^Flashcards/ }).click();
  await page.getByRole("link", { name: "Review this topic" }).click();
  await expect(page.getByText("Built in", { exact: true })).toBeVisible();
  const card = page.getByRole("region", { name: "Card" });
  const { cards } = await api(page, "GET", "/api/flashcards?topicId=WFM03:1.1");
  await expect(page.getByText(`${cards.length} cards left`)).toBeVisible();
  await page.getByRole("button", { name: /Show answer/ }).click();
  await expect(card.locator(".katex").first()).toBeVisible();
  // The buttons say how long it takes until the card comes back.
  await expect(page.getByRole("button", { name: /^Again/ })).toContainText(/Again1 min/);
  await expect(page.getByRole("button", { name: /^Easy/ })).toContainText(/Easy\d+ d/);
  await page.getByRole("button", { name: /^Easy/ }).click();
  await expect(page.getByText(`${cards.length - 1} cards left`)).toBeVisible();
});

test.describe("in History", () => {
  test.use({ subject: "history" });
  test("cards appear once the option is chosen", async ({ page }) => {
    const { unit } = await api(page, "GET", "/api/units/WHI02");
    await page.goto("/flashcards");
    const notice = page.getByText(/^Built-in cards for .* appear once you/);
    await expect(notice).toContainText("Unit 2");
    await api(page, "PATCH", "/api/units/WHI02", { selectedOption: "1B" });
    await page.reload();
    await expect(notice).not.toContainText("Unit 2");
    await expect(page.getByText(/^\d+ new cards to learn today$/)).toBeVisible();
    await api(page, "PATCH", "/api/units/WHI02", { selectedOption: unit.selectedOption });
  });
});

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

  const { cards } = await api(page, "GET", "/api/flashcards?unitId=WME02&source=manual");
  expect(cards.filter((c: any) => /work-energy/.test(c.front))).toHaveLength(1);

  await withoutBuiltIn(page, "WME02:3.1");
  await api(page, "PATCH", `/api/flashcards/${cards.find((c: any) => /work-energy/.test(c.front)).id}`, { topicId: "WME02:3.1" });
  await page.goto("/flashcards/review?kind=topic&topicIds=WME02:3.1");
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
    await page.getByRole("button", { name: "Start review" }).tap();
    await page.waitForURL(/\/flashcards\/review/);
  };
  const leave = () => page.getByRole("link", { name: "Flashcards", exact: true }).first().click();
  // New cards of one's own come first. Without one, the review starts with a built-in card.
  const onlyBuiltIn = async () => {
    await expect(page.getByRole("button", { name: /Show answer/ })).toBeVisible();
    await expect(page.getByText("Built in", { exact: true })).toBeVisible();
  };

  await openReview();
  await expect(page.getByText("What does the Poisson parameter equal?")).toBeVisible();
  await page.getByRole("button", { name: /Show answer/ }).tap();
  await page.getByRole("button", { name: /^Easy/ }).tap();
  await onlyBuiltIn();

  // Rated Easy, the card is not due for days. It must not come back.
  await leave();
  await openReview();
  await onlyBuiltIn();
  await expect(page.getByText("What does the Poisson parameter equal?")).toHaveCount(0);

  // A card made after that review shows up in the next one.
  await leave();
  await add("When can a binomial be approximated by a Poisson?", "When n is large and p is small.");
  await openReview();
  await expect(page.getByText("When can a binomial be approximated by a Poisson?")).toBeVisible();

  // Edited, suspended and deleted cards.
  const { cards } = await api(page, "GET", "/api/flashcards?unitId=WST02&source=manual");
  const second = cards.find((c: any) => /binomial/.test(c.front));
  await leave();
  await api(page, "PATCH", `/api/flashcards/${second.id}`, { front: "State when a Poisson can replace a binomial." });
  await openReview();
  await expect(page.getByText("State when a Poisson can replace a binomial.")).toBeVisible();
  await leave();
  await api(page, "PATCH", `/api/flashcards/${second.id}`, { suspended: true });
  await openReview();
  await onlyBuiltIn();
  await leave();
  await api(page, "PATCH", `/api/flashcards/${second.id}`, { suspended: false });
  await openReview();
  await expect(page.getByText("State when a Poisson can replace a binomial.")).toBeVisible();
  await leave();
  await api(page, "DELETE", `/api/flashcards/${second.id}`);
  await openReview();
  await onlyBuiltIn();
});

test("the whole flashcard flow by touch: create, edit, rate, requeue, suspend, resume and delete", async ({ page, errors }) => {
  errors.allow(/404/);
  const topic = "WFM01:1.4";
  await withoutBuiltIn(page, topic);
  await page.goto("/flashcards");
  const card = page.getByRole("region", { name: "Card" });
  const create = async (front: string, back: string) => {
    await page.getByRole("button", { name: "New card", exact: true }).tap();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Unit").selectOption("WFM01");
    await dialog.getByLabel("Topic").selectOption(topic);
    await dialog.getByLabel("Front").fill(front);
    await dialog.getByLabel("Back").fill(back);
    await dialog.getByRole("button", { name: "Save" }).tap();
    await expect(dialog).toHaveCount(0);
  };
  const openReview = async () => {
    await page.getByRole("button", { name: /^Other ways to review/ }).tap();
    await page.getByRole("button", { name: /^By topic/ }).tap();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Unit").selectOption("WFM01");
    await dialog.getByLabel("Topic").selectOption(topic);
    await dialog.getByRole("button", { name: /^Start/ }).tap();
    await page.waitForURL(/\/flashcards\/review/);
  };
  await create("What is the modulus of 3 + 4i?", "5");
  await create("What is the conjugate of 2 - i?", "2 + i");
  await expect(page.getByText("What is the conjugate of 2 - i?")).toBeVisible();

  await openReview();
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
  await openReview();
  await expect(card.getByText("What is the conjugate of 2 - i?")).toBeVisible();

  // Deleted on another screen while the review is open: rating it moves on instead of getting stuck.
  const { cards } = await api(page, "GET", "/api/flashcards?unitId=WFM01&source=manual");
  await api(page, "DELETE", `/api/flashcards/${cards.find((c: any) => /conjugate/.test(c.front)).id}`);
  await page.getByRole("button", { name: /Show answer/ }).tap();
  await page.getByRole("button", { name: /^Good/ }).tap();
  await expect(card.getByText("Find the modulus of 3 + 4i.")).toBeVisible();
});

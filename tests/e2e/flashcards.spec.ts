import { api, expect, test } from "./helpers";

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

  const history = await api(page, "GET", "/api/history?limit=10");
  expect(history.some((e: any) => e.type === "flashcard.reviewed")).toBe(true);
});

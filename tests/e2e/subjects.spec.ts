import type { Page } from "@playwright/test";
import { api, expect, LOCAL_TARGET, test } from "./helpers";

// One subject at a time: chosen once, remembered, and never mixed.

const switcher = (page: Page) => page.getByRole("button", { name: /^Subject: / });

test.describe("a device with no subject yet", () => {
  test.use({ subject: "" });

  test("asks for a subject, shows only that one, and remembers it", async ({ page }) => {
    // The server build shares one account between tests, so forget any choice saved there.
    if (!LOCAL_TARGET) await page.route("**/api/settings", async (route) => (route.request().method() === "GET" ? route.fulfill({ json: {} }) : route.continue()));
    await page.goto("/papers");
    await expect(page.getByRole("heading", { name: "Which subject are you studying?" })).toBeVisible();
    await page.getByRole("button", { name: /^Biology/ }).click();
    await expect(switcher(page)).toHaveAccessibleName("Subject: Biology. Change subject");
    if (LOCAL_TARGET) await expect.poll(async () => (await api(page, "GET", "/api/settings"))["study.subject"]).toBe("biology");

    await page.goto("/papers");
    const units = page.getByRole("combobox", { name: "Unit" }).locator("option");
    await expect(units).toHaveText([/All/, /^Unit 1 /, /^Unit 2 /, /^Unit 3 /, /^Unit 4 /, /^Unit 5 /, /^Unit 6 /]);
    await expect(page.getByText("Pure Mathematics")).toHaveCount(0);
  });
});

test("changing the subject changes every page, and a link to another subject switches to it", async ({ page }) => {
  await page.goto("/papers");
  await expect(page.getByRole("combobox", { name: "Unit" }).locator("option").nth(1)).toHaveText(/^P1 /);
  await switcher(page).click();
  await page.getByRole("menuitemradio", { name: "History" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(switcher(page)).toHaveAccessibleName("Subject: History. Change subject");
  await page.goto("/questions");
  await expect(page.getByRole("combobox", { name: "Unit" }).locator("option")).toHaveCount(5);
  await expect(page.getByRole("combobox", { name: "Subject" })).toHaveCount(0);
  await expect(page.getByText(/mixed/i)).toHaveCount(0);

  await page.goto("/units/WBS11");
  await expect(switcher(page)).toHaveAccessibleName("Subject: Business. Change subject");
  await page.goto("/flashcards");
  await expect(switcher(page)).toHaveAccessibleName("Subject: Business. Change subject");
  await expect(page.getByText(/mixed/i)).toHaveCount(0);
});

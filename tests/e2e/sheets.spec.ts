import { expect, test } from "./helpers";

test("a topic opens on its cheat sheet, which fits its columns and uses no AI", async ({ page }) => {
  const ai: string[] = [];
  page.on("request", (r) => {
    if (/anthropic|\/lesson$|\/tutor/.test(r.url())) ai.push(r.url());
  });
  await page.goto(`/topics/${encodeURIComponent("WBI11:2.10")}`);
  await expect(page.getByRole("heading", { name: "DNA, RNA and replication" })).toBeVisible();
  await expect(page.getByText("Semi-conservative replication")).toBeVisible();
  await expect(page.getByText(/^Sources: Pearson IAL Biology specification/)).toBeVisible();
  expect(await page.locator(".cheat-sheet").evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
  // The specification's own points stay one tap away.
  await page.getByRole("button", { name: /^Specification points/ }).click();
  await expect(page.getByRole("heading", { name: "What you need to know" })).toBeVisible();

  // A parent topic lists the sheets of its subtopics.
  await page.goto(`/topics/${encodeURIComponent("WBI11:2")}`);
  await page.getByRole("button", { name: /^Inheritance/ }).click();
  await expect(page.getByText("the combination of alleles an organism has")).toBeVisible();
  // Superscripts and subscripts are smaller than the text they belong to.
  await page.goto(`/topics/${encodeURIComponent("WBI11:1.19")}`);
  const sizes = await page.locator(".cheat-sheet .msupsub .mtight").first().evaluate((el) => [parseFloat(getComputedStyle(el).fontSize), parseFloat(getComputedStyle(el.closest(".katex")!).fontSize)]);
  expect(sizes[0]).toBeLessThan(sizes[1] * 0.8);
  expect(ai).toEqual([]);
});

import { expect, test } from "./helpers";

test("maths topics and units link to MadAsMaths", async ({ page }) => {
  await page.goto(`/topics/${encodeURIComponent("WMA14:6")}`);
  await page.getByRole("tab", { name: /Practice/ }).click();
  const link = page.getByRole("link", { name: /Integration by parts/ });
  await expect(link).toHaveAttribute("href", "https://madasmaths.com/archive/maths_booklets/standard_topics/integration/integration_by_parts.pdf");
  await expect(link).toHaveAttribute("target", "_blank");
  if (process.env.SHOT_MAD) await page.screenshot({ path: process.env.SHOT_MAD, fullPage: true });

  await page.goto("/units/WMA14");
  await expect(page.getByRole("link", { name: /C4 papers/ })).toHaveAttribute("href", /^https:\/\/madasmaths\.com\/archive_iygb_practice_papers_c4/);
  if (process.env.SHOT_MAD) await page.getByRole("link", { name: /C4 papers/ }).scrollIntoViewIfNeeded().then(() => page.screenshot({ path: process.env.SHOT_MAD!.replace(".png", "-unit.png") }));
  await page.goto("/units/WBI11");
  await expect(page.getByText("Examination", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("MadAsMaths practice papers")).toHaveCount(0);
});

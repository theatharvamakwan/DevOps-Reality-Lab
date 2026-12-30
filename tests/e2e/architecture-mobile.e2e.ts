import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("architecture labs are usable on a narrow screen", async ({ page }) => {
  for (const [slug, title, choice] of [
    ["rolling-release", "Manage a rolling release", "Start one new replica"],
    ["queue-backlog", "Work through an order backlog", "Inspect worker and downstream capacity"],
    ["zone-failure", "Recover from a zone outage", "Route away from zone B"],
  ]) {
    await page.goto(`/simulations/${slug}`);
    const lab = page.getByRole("region", { name: title });
    await expect(lab.getByRole("heading", { name: title })).toBeVisible();
    await lab.getByRole("button", { name: choice }).click();
    await expect(lab.getByRole("status")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
});

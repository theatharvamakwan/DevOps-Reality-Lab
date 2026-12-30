import { expect, test } from "@playwright/test";

test("navigation opens each learning area", async ({ page }) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "Site navigation" });
  await menu.getByRole("button", { name: "Start exploring" }).click();
  await expect(menu.getByRole("link", { name: /Mission library/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu.getByRole("button", { name: "Start exploring" })).toHaveAttribute("aria-expanded", "false");
  await menu.getByRole("button", { name: "Start exploring" }).click();
  await menu.getByRole("link", { name: /Simulations/ }).click();
  await expect(page.getByRole("heading", { name: "Production simulations" })).toBeVisible();
  await page.getByRole("contentinfo").getByRole("link", { name: "Learning paths" }).click();
  await expect(page.getByRole("heading", { name: "Learning paths", exact: true })).toBeVisible();
  await page.getByRole("contentinfo").getByRole("link", { name: "Mission library" }).click();
  await expect(page).toHaveURL(/\/missions$/);
});

test("release lab explains a failed choice and restores progress", async ({ page }) => {
  await page.goto("/simulations/cicd-pipeline");
  const lab = page.getByRole("region", { name: "Run a release pipeline" });
  await lab.getByRole("button", { name: "Build the application" }).click();
  await lab.getByRole("button", { name: "Promote the failing build" }).click();
  await expect(lab.getByRole("status")).toContainText("failed test");
  await expect(lab.getByRole("heading", { name: "Test", exact: true })).toBeVisible();
  await lab.getByRole("button", { name: "Fix the change and rerun checks" }).click();
  await lab.getByRole("button", { name: "Publish a versioned image" }).click();
  await lab.getByRole("button", { name: "Deploy to a small canary" }).click();
  await lab.getByRole("button", { name: "Roll back the canary" }).click();
  await expect(lab.getByRole("heading", { name: "Release exercise complete" })).toBeVisible();
  await page.reload();
  await expect(lab.getByRole("heading", { name: "Release exercise complete" })).toBeVisible();
});

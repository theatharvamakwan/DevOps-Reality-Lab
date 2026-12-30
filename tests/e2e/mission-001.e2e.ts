import { expect, test } from "@playwright/test";

test("complete the incident and submit a report", async ({ page }) => {
  await page.goto("/missions/mission-001");
  const tools = page.getByRole("navigation", { name: "Mission tools" });
  await expect(page.getByText("Degraded · HTTP 503")).toBeVisible();
  await page.getByRole("button", { name: "logs", exact: true }).click();
  await page.getByRole("button", { name: "inventory", exact: true }).click();
  await tools.getByRole("button", { name: "Configuration" }).click();
  await page.getByRole("button", { name: "Use text field" }).click();
  await page.getByRole("textbox", { name: "Application configuration" }).fill("DB_HOST=shopping-db.internal");
  await page.getByRole("button", { name: "Apply configuration" }).click();
  await page.getByRole("button", { name: "Run health check" }).click();
  await expect(page.getByText("Health check passed · HTTP 200")).toBeVisible();
  await tools.getByRole("button", { name: "Incident report" }).click();
  await page.getByRole("textbox", { name: "Symptoms" }).fill("Shopping API returned HTTP 503.");
  await page.getByRole("textbox", { name: "Cause" }).fill("The database hostname was outdated.");
  await page.getByRole("textbox", { name: "Fix" }).fill("Updated the application database hostname.");
  await page.getByRole("textbox", { name: "Verification" }).fill("The health check returned HTTP 200.");
  await page.getByRole("button", { name: "Submit report" }).click();
  await expect(page.getByRole("button", { name: "Report submitted" })).toBeDisabled();
  await expect(page.getByText("Healthy · HTTP 200")).toBeVisible();
  await page.reload();
  await tools.getByRole("button", { name: "Incident report" }).click();
  await expect(page.getByRole("button", { name: "Report submitted" })).toBeDisabled();
  await expect(page.getByRole("textbox", { name: "Cause" })).toHaveValue("The database hostname was outdated.");
});

test("workspace tools and hint are available by keyboard", async ({ page }) => {
  await page.goto("/missions/mission-001");
  const tools = page.getByRole("navigation", { name: "Mission tools" });
  const configuration = tools.getByRole("button", { name: "Configuration" });
  await configuration.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Apply configuration" })).toBeVisible();
  const hint = page.getByRole("button", { name: "Ask for a hint" });
  await expect(hint).toBeEnabled();
  await hint.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("status")).toBeVisible();
  await page.getByRole("button", { name: "Hide hint" }).click();
});

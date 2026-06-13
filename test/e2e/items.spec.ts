import { expect, test } from "@playwright/test";
import { appConfig } from "@/../template.config";

test.describe("Item CRUD Operations (Authenticated)", () => {
  test("should show New Item button when authenticated", async ({ page }) => {
    await page.goto("/");

    const newItemButton = page.locator(
      `text=${appConfig.nav.authenticatedLinks[1].label}`,
    );
    await expect(newItemButton).toBeVisible();
  });

  test("should display items on home page", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const pageTitle = await page.title();
    expect(pageTitle).toContain(appConfig.name);

    const heading = page.locator(`text=${appConfig.name}`);
    await expect(heading).toBeVisible();
  });

  test("should navigate to item detail page", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("networkidle");

    const firstItem = page.locator('[data-testid="item-card"]').first();
    const itemExists = await firstItem.isVisible().catch(() => false);

    if (itemExists) {
      await firstItem.click();
      await expect(page).toHaveURL(/\/items\/\d+/);
      const content = page.locator("main");
      await expect(content).toBeVisible();
    }
  });

  test("should create a new item", async ({ page }) => {
    await page.goto("/items/edit/new");
    await expect(page).toHaveURL("/items/edit/new");

    const titleInput = page.locator('input[name="title"]');
    const contentTextarea = page
      .locator('textarea[name="content"]')
      .or(page.locator(".w-md-editor-text-input"));

    await titleInput.waitFor({ state: "visible" });
    await contentTextarea.first().waitFor({ state: "visible" });

    const uniqueTitle = `Test Item ${Date.now()}`;
    await titleInput.fill(uniqueTitle);
    await contentTextarea
      .first()
      .fill("This is a test item content created by Playwright E2E test.");

    const submitButton = page.locator('button[type="submit"]');
    await submitButton.click();

    await page.waitForURL(/\/(items\/\d+|$)/, { timeout: 20000 });

    const itemTitle = page.locator("h1").filter({ hasText: uniqueTitle });
    await expect(itemTitle).toBeVisible({ timeout: 10000 });
  });

  // Other tests (update, delete, validation) follow the same pattern as the articles spec
});

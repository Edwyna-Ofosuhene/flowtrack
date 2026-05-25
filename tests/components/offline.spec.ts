import { test, expect } from "@playwright/test";

test.describe("Offline fallback page", () => {
  test("offline page renders", async ({ page }) => {
    await page.goto("/~offline");
    // The offline page should load and show some content
    await expect(page.locator("body")).not.toBeEmpty();
  });
});

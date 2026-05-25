import { test, expect } from "@playwright/test";

test.describe("Auth redirect (protected routes)", () => {
  test("unauthenticated user on / is redirected to /login", async ({ page }) => {
    await page.goto("/");
    // Should redirect to login since we're not authenticated
    await expect(page).toHaveURL(/\/login/);
  });

  test("unauthenticated user on /people is redirected to /login", async ({ page }) => {
    await page.goto("/people");
    await expect(page).toHaveURL(/\/login/);
  });

  test("unauthenticated user on /stock is redirected to /login", async ({ page }) => {
    await page.goto("/stock");
    await expect(page).toHaveURL(/\/login/);
  });

  test("unauthenticated user on /ledger is redirected to /login", async ({ page }) => {
    await page.goto("/ledger");
    await expect(page).toHaveURL(/\/login/);
  });

  test("/login page loads without redirect loop", async ({ page }) => {
    await page.goto("/login");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("heading", { name: "FlowTrack" })).toBeVisible();
  });

  test("/signup page loads without redirect loop", async ({ page }) => {
    await page.goto("/signup");
    await expect(page).toHaveURL(/\/signup/);
    await expect(page.getByRole("heading", { name: "FlowTrack" })).toBeVisible();
  });
});

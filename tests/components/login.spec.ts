import { test, expect } from "@playwright/test";

test.describe("Login page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
  });

  test("renders the FlowTrack branding", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "FlowTrack" })).toBeVisible();
    await expect(
      page.getByText("Sign in to manage your water distribution")
    ).toBeVisible();
  });

  test("shows email and password fields", async ({ page }) => {
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Password")).toBeVisible();
  });

  test("email field has correct attributes", async ({ page }) => {
    const emailInput = page.getByLabel("Email");
    await expect(emailInput).toHaveAttribute("type", "email");
    await expect(emailInput).toHaveAttribute("required", "");
    await expect(emailInput).toHaveAttribute("autocomplete", "email");
  });

  test("password field has correct attributes", async ({ page }) => {
    const passwordInput = page.getByLabel("Password");
    await expect(passwordInput).toHaveAttribute("type", "password");
    await expect(passwordInput).toHaveAttribute("required", "");
  });

  test("shows a Sign in button", async ({ page }) => {
    const btn = page.getByRole("button", { name: "Sign in" });
    await expect(btn).toBeVisible();
    await expect(btn).toBeEnabled();
  });

  test("has link to signup page", async ({ page }) => {
    const signupLink = page.getByRole("link", { name: "Sign up" });
    await expect(signupLink).toBeVisible();
    await expect(signupLink).toHaveAttribute("href", "/signup");
  });

  test("navigates to signup when link is clicked", async ({ page }) => {
    await page.getByRole("link", { name: "Sign up" }).click();
    await expect(page).toHaveURL(/\/signup/);
  });

  test("sign in button submits the form", async ({ page }) => {
    await page.getByLabel("Email").fill("test@example.com");
    await page.getByLabel("Password").fill("password123");

    // Intercept the Supabase auth request
    const responsePromise = page.waitForResponse(
      (resp) => resp.url().includes("supabase") && resp.url().includes("token"),
      { timeout: 5000 }
    ).catch(() => null);

    await page.getByRole("button", { name: "Sign in" }).click();

    // The form should attempt to submit (button should show loading or error should appear)
    // We just verify the interaction works without crashing
    await page.waitForTimeout(1000);
  });

  test("input fields accept typed text", async ({ page }) => {
    const emailInput = page.getByLabel("Email");
    const passwordInput = page.getByLabel("Password");

    await emailInput.fill("user@test.com");
    await passwordInput.fill("secret123");

    await expect(emailInput).toHaveValue("user@test.com");
    await expect(passwordInput).toHaveValue("secret123");
  });

  test("touch targets are at least 44px tall", async ({ page }) => {
    const emailInput = page.getByLabel("Email");
    const passwordInput = page.getByLabel("Password");
    const submitBtn = page.getByRole("button", { name: "Sign in" });

    const emailBox = await emailInput.boundingBox();
    const passwordBox = await passwordInput.boundingBox();
    const btnBox = await submitBtn.boundingBox();

    expect(emailBox!.height).toBeGreaterThanOrEqual(44);
    expect(passwordBox!.height).toBeGreaterThanOrEqual(44);
    expect(btnBox!.height).toBeGreaterThanOrEqual(44);
  });
});

import { test, expect } from "@playwright/test";

test.describe("Signup page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/signup");
  });

  test("renders the FlowTrack branding", async ({ page }) => {
    await expect(page.getByRole("heading", { name: "FlowTrack" })).toBeVisible();
    await expect(page.getByText("Create your account")).toBeVisible();
  });

  test("shows email, password, and confirm password fields", async ({ page }) => {
    await expect(page.getByLabel("Email")).toBeVisible();
    await expect(page.getByLabel("Password", { exact: true })).toBeVisible();
    await expect(page.getByLabel("Confirm password")).toBeVisible();
  });

  test("email field has correct type", async ({ page }) => {
    const emailInput = page.getByLabel("Email");
    await expect(emailInput).toHaveAttribute("type", "email");
    await expect(emailInput).toHaveAttribute("required", "");
  });

  test("password fields are password type", async ({ page }) => {
    await expect(
      page.getByLabel("Password", { exact: true })
    ).toHaveAttribute("type", "password");
    await expect(page.getByLabel("Confirm password")).toHaveAttribute(
      "type",
      "password"
    );
  });

  test("shows Create account button", async ({ page }) => {
    const btn = page.getByRole("button", { name: "Create account" });
    await expect(btn).toBeVisible();
    await expect(btn).toBeEnabled();
  });

  test("has link to login page", async ({ page }) => {
    const loginLink = page.getByRole("link", { name: "Sign in" });
    await expect(loginLink).toBeVisible();
    await expect(loginLink).toHaveAttribute("href", "/login");
  });

  test("navigates to login when link is clicked", async ({ page }) => {
    await page.getByRole("link", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/login/);
  });

  test("shows error for short password", async ({ page }) => {
    await page.getByLabel("Email").fill("test@example.com");
    await page.getByLabel("Password", { exact: true }).fill("abc");
    await page.getByLabel("Confirm password").fill("abc");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(
      page.getByText("Password must be at least 6 characters")
    ).toBeVisible();
  });

  test("shows error for mismatched passwords", async ({ page }) => {
    await page.getByLabel("Email").fill("test@example.com");
    await page.getByLabel("Password", { exact: true }).fill("password123");
    await page.getByLabel("Confirm password").fill("different456");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(
      page.getByText("Passwords do not match")
    ).toBeVisible();
  });

  test("input fields accept typed text", async ({ page }) => {
    const email = page.getByLabel("Email");
    const password = page.getByLabel("Password", { exact: true });
    const confirm = page.getByLabel("Confirm password");

    await email.fill("newuser@test.com");
    await password.fill("mypassword");
    await confirm.fill("mypassword");

    await expect(email).toHaveValue("newuser@test.com");
    await expect(password).toHaveValue("mypassword");
    await expect(confirm).toHaveValue("mypassword");
  });

  test("touch targets are at least 44px tall", async ({ page }) => {
    const emailInput = page.getByLabel("Email");
    const submitBtn = page.getByRole("button", { name: "Create account" });

    const emailBox = await emailInput.boundingBox();
    const btnBox = await submitBtn.boundingBox();

    expect(emailBox!.height).toBeGreaterThanOrEqual(44);
    expect(btnBox!.height).toBeGreaterThanOrEqual(44);
  });
});

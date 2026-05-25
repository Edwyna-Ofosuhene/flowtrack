import { test, expect } from "@playwright/test";

test.describe("PWA manifest and meta tags", () => {
  test("manifest.json is accessible", async ({ page }) => {
    const response = await page.goto("/manifest.json");
    expect(response!.status()).toBe(200);

    const manifest = await response!.json();
    expect(manifest.name).toBeTruthy();
    expect(manifest.short_name).toBeTruthy();
    expect(manifest.start_url).toBeTruthy();
    expect(manifest.display).toBe("standalone");
    expect(manifest.icons).toBeDefined();
    expect(manifest.icons.length).toBeGreaterThan(0);
  });

  test("login page has PWA meta tags", async ({ page }) => {
    await page.goto("/login");

    // Check viewport meta
    const viewport = page.locator('meta[name="viewport"]');
    await expect(viewport).toHaveAttribute("content", /width=device-width/);

    // Check theme color
    const themeColor = page.locator('meta[name="theme-color"]');
    await expect(themeColor).toHaveAttribute("content", "#2456E6");

    // Check manifest link
    const manifestLink = page.locator('link[rel="manifest"]');
    await expect(manifestLink).toHaveAttribute("href", "/manifest.json");
  });

  test("app icons are accessible", async ({ page }) => {
    const icon192 = await page.goto("/icons/icon-192x192.svg");
    expect(icon192!.status()).toBe(200);

    const icon512 = await page.goto("/icons/icon-512x512.svg");
    expect(icon512!.status()).toBe(200);
  });

  test("apple-mobile-web-app meta tags are present", async ({ page }) => {
    await page.goto("/login");

    const capable = page.locator('meta[name="apple-mobile-web-app-capable"]').first();
    await expect(capable).toHaveAttribute("content", "yes");

    const statusBar = page.locator(
      'meta[name="apple-mobile-web-app-status-bar-style"]'
    ).first();
    await expect(statusBar).toHaveAttribute("content", "default");
  });
});

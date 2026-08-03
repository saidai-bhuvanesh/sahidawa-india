import { test, expect } from "@playwright/test";

test.describe("Smoke Tests", () => {
    test("homepage should load successfully with main content", async ({ page }) => {
        await page.goto("/en");

        // Check that the page loads without error
        await expect(page.locator("body")).toBeVisible();

        // Verify key elements are present on homepage
        // Check for navigation elements
        const nav = page.locator("nav");
        await expect(nav).toBeVisible({ timeout: 10000 });

        // Check for main content area
        const main = page.locator("main");
        await expect(main).toBeVisible({ timeout: 10000 });
    });

    test("scan page should load with scanner UI elements", async ({ page }) => {
        await page.goto("/en/scan");

        // Wait for the page to load
        await expect(page.locator("body")).toBeVisible();

        // Verify scan page has the batch input field
        const batchInput = page.locator("#batch-input, input[placeholder*='batch' i], input[placeholder*='Batch' i]");
        await expect(batchInput.first()).toBeVisible({ timeout: 10000 });
    });

    test("map page should load with map container", async ({ page }) => {
        await page.goto("/en/map");

        // Wait for the page to load
        await expect(page.locator("body")).toBeVisible();

        // Verify map page has map-related elements
        const mapContainer = page.locator("[class*='map' i], #map, [id*='map' i]");
        await expect(mapContainer.first()).toBeVisible({ timeout: 10000 });
    });

    test("expiry tracker page should load with form elements", async ({ page }) => {
        await page.goto("/en/expiry-tracker");

        // Wait for the page to load
        await expect(page.locator("body")).toBeVisible();

        // Verify expiry tracker has add button
        const addButton = page.getByRole("button", { name: /add/i });
        await expect(addButton).toBeVisible({ timeout: 10000 });
    });

    test("health schemes page should load with content", async ({ page }) => {
        await page.goto("/en/schemes");

        // Wait for the page to load
        await expect(page.locator("body")).toBeVisible();

        // Verify schemes page has main content
        const main = page.locator("main");
        await expect(main).toBeVisible({ timeout: 10000 });
    });
});

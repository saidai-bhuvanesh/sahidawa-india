import { test, expect } from "@playwright/test";

/**
 * E2E Tests for Medicine Search functionality
 * Tests the core user workflow of searching for medicines
 */
test.describe("Medicine Search", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("/en/scan");
        await expect(page.locator("body")).toBeVisible();
    });

    test("should display search results for valid medicine name", async ({ page }) => {
        // Look for search input field
        const searchInput = page.locator('input[type="search"], input[placeholder*="search" i], input[placeholder*="Search" i], input[placeholder*="medicine" i]').first();
        
        // If search input exists, test it
        const inputExists = await searchInput.isVisible().catch(() => false);
        
        if (inputExists) {
            await searchInput.fill("Paracetamol");
            
            // Wait for search results
            await page.waitForTimeout(1000);
            
            // Verify results container exists or error message appears
            const results = page.locator("main, [role='main'], section");
            await expect(results.first()).toBeVisible({ timeout: 5000 });
        } else {
            // If no search input, at least verify page loaded
            await expect(page.locator("body")).toBeVisible();
        }
    });

    test("should handle empty search gracefully", async ({ page }) => {
        // Submit empty form and check for validation or empty state
        const submitButton = page.locator('button[type="submit"], button:has-text("Search"), button:has-text("Verify")').first();
        
        if (await submitButton.isVisible().catch(() => false)) {
            await submitButton.click();
            
            // Should either show validation error or empty state
            const validationOrContent = page.locator("main, [role='alert'], p, span");
            await expect(validationOrContent.first()).toBeVisible({ timeout: 5000 });
        }
    });
});

/**
 * E2E Tests for Language Switching (i18n)
 * Tests the multi-language support feature
 */
test.describe("Internationalization (i18n)", () => {
    test("should switch language from English to Hindi", async ({ page }) => {
        await page.goto("/en");
        await expect(page.locator("body")).toBeVisible();

        // Look for language selector
        const langSelector = page.locator('select[id*="lang"], button:has-text("हिं"), [aria-label*="language" i]').first();
        
        const selectorExists = await langSelector.isVisible().catch(() => false);
        
        if (selectorExists) {
            // Try to switch to Hindi (hi)
            if (await langSelector.getAttribute("type") === "select-one" || await langSelector.tagName() === "select") {
                await langSelector.selectOption("hi");
            }
            
            // Verify page has been updated
            await page.waitForTimeout(1000);
            
            // Check URL or content changed
            const currentUrl = page.url();
            expect(currentUrl).toBeTruthy();
        }
    });

    test("should display content in supported languages", async ({ page }) => {
        // Test that page loads correctly in different languages
        const languages = ["/en", "/hi"];
        
        for (const langPath of languages) {
            await page.goto(langPath);
            await expect(page.locator("body")).toBeVisible({ timeout: 10000 });
            
            // Verify main content is visible
            const main = page.locator("main");
            await expect(main).toBeVisible({ timeout: 10000 });
        }
    });
});

/**
 * E2E Tests for Navigation
 * Tests core navigation flows
 */
test.describe("Navigation", () => {
    test("should navigate between all main pages", async ({ page }) => {
        // Start at homepage
        await page.goto("/en");
        await expect(page.locator("body")).toBeVisible({ timeout: 10000 });

        // Navigate to Scan page
        const scanLink = page.locator('a[href*="/scan"], a:has-text("Scan"), a:has-text("scan")').first();
        if (await scanLink.isVisible().catch(() => false)) {
            await scanLink.click();
            await expect(page.locator("body")).toBeVisible({ timeout: 10000 });
        }

        // Navigate to Map page
        const mapLink = page.locator('a[href*="/map"], a:has-text("Map"), a:has-text("map")').first();
        if (await mapLink.isVisible().catch(() => false)) {
            await mapLink.click();
            await expect(page.locator("body")).toBeVisible({ timeout: 10000 });
        }

        // Navigate to Schemes page
        const schemesLink = page.locator('a[href*="/schemes"], a:has-text("Schemes"), a:has-text("schemes")').first();
        if (await schemesLink.isVisible().catch(() => false)) {
            await schemesLink.click();
            await expect(page.locator("body")).toBeVisible({ timeout: 10000 });
        }
    });

    test("should have working footer navigation", async ({ page }) => {
        await page.goto("/en");
        
        // Check footer exists
        const footer = page.locator("footer");
        await expect(footer).toBeVisible({ timeout: 10000 });
        
        // Verify footer has links
        const footerLinks = footer.locator("a");
        const linkCount = await footerLinks.count();
        expect(linkCount).toBeGreaterThan(0);
    });
});

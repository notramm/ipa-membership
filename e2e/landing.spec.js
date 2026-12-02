import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test('renders header, hamburger menu, President & 3 Members, bilingual toggle, and redirects to /apply', async ({ page }) => {
    await page.goto('/');

    // 1. Header unchanged + Hamburger Menu button present
    await expect(page.locator('.site-header__title')).toContainText('INDIAN PRESS ASSOCIATION');
    const menuBtn = page.locator('[data-testid="hamburger-menu-btn"]');
    await expect(menuBtn).toBeVisible();

    // 2. Open left-side hamburger menu -> About Us & Registration (no public Admin Login link)
    await menuBtn.click();
    const dropdown = page.locator('[data-testid="hamburger-menu-dropdown"]');
    await expect(dropdown).toBeVisible();
    await expect(dropdown).toContainText('About Us');
    await expect(dropdown).toContainText('Registration');
    await expect(dropdown).not.toContainText('Login');

    // Close menu via Escape
    await page.keyboard.press('Escape');
    await expect(dropdown).not.toBeVisible();

    // 3. President Section & 3-Member Horizontal Grid
    await expect(page.locator('[data-testid="president-section"]')).toContainText('President');
    const membersGrid = page.locator('[data-testid="members-grid"]');
    await expect(membersGrid.locator('.landing-member-card')).toHaveCount(3);

    // 4. Language toggle works on Landing Page
    await page.click('[data-testid="language-toggle"]');
    await expect(page.locator('.site-header__title')).toContainText('भारतीय प्रेस एसोसिएशन');
    await expect(page.locator('[data-testid="president-section"]')).toContainText('अध्यक्ष');
    await page.click('[data-testid="language-toggle"]');

    // 5. Check zero horizontal overflow at 360px
    const overflow360 = await page.evaluate(() => globalThis.document.documentElement.scrollWidth > globalThis.document.documentElement.clientWidth);
    expect(overflow360).toBe(false);

    // 6. Clicking Apply CTA redirects to /apply
    await page.click('[data-testid="landing-apply-btn"]');
    await expect(page).toHaveURL(/\/apply$/);
    await expect(page.locator('h2:has-text("Personal Details")')).toBeVisible();
  });
});

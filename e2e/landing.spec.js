import { test, expect } from '@playwright/test';

test.describe('Landing Page', () => {
  test('renders header, hamburger menu, Leadership Team, 6 Core Members, About Us, bilingual toggle, and redirects to /apply', async ({ page }) => {
    await page.goto('/');

    // 1. Header shows Mira Bhayandar + Hamburger Menu button present
    await expect(page.locator('.site-header__title')).toContainText('INDIAN PRESS ASSOCIATION (MIRA BHAYANDAR)');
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

    // 3. President Section, 2 Office Bearers & 6 Core Team Members
    const presidentSection = page.locator('[data-testid="president-section"]');
    await expect(presidentSection).toContainText('Prabhakar Dashrath Giri');
    await expect(presidentSection).toContainText('President');

    const officeBearersGrid = page.locator('[data-testid="office-bearers-grid"]');
    await expect(officeBearersGrid.locator('.landing-member-card')).toHaveCount(2);
    await expect(officeBearersGrid).toContainText('Ghanshyam Ambokar');
    await expect(officeBearersGrid).toContainText('Seshmani Yadav');

    const membersGrid = page.locator('[data-testid="members-grid"]');
    await expect(membersGrid.locator('.landing-member-card')).toHaveCount(6);
    await expect(membersGrid.locator('img')).toHaveCount(6);
    await expect(membersGrid).toContainText('Dharmendra Pal');
    await expect(membersGrid).toContainText('Mehboob Qureshi');

    await expect(page.locator('[data-testid="leadership-team-details"]')).toContainText('One Association, One Voice, One Strong Journalistic Community!');

    // 4. Language toggle works on Landing Page (EN -> HI -> MR -> EN)
    await page.click('[data-testid="lang-hi"]');
    await expect(page.locator('.site-header__title')).toContainText('भारतीय प्रेस एसोसिएशन (मीरा-भाईंदर)');
    await expect(page.locator('[data-testid="president-section"]')).toContainText('अध्यक्ष');
    await page.click('[data-testid="lang-mr"]');
    await expect(page.locator('.site-header__title')).toContainText('भारतीय प्रेस असोसिएशन (मीरा-भाईंदर)');
    await expect(page.locator('[data-testid="landing-apply-btn"]')).toContainText('सदस्यत्वासाठी अर्ज करा');
    await page.click('[data-testid="lang-en"]');

    // 5. Clicking "About Us" in hamburger menu navigates to /aboutus
    await menuBtn.click();
    await dropdown.locator('a:has-text("About Us")').click();
    await expect(page).toHaveURL(/\/aboutus$/);
    await expect(page.locator('[data-testid="about-us-page-content"]')).toContainText('हमारा उद्देश्य (Our Mission)');

    // Check zero horizontal overflow on /aboutus at 360px
    const aboutOverflow360 = await page.evaluate(() => globalThis.document.documentElement.scrollWidth > globalThis.document.documentElement.clientWidth);
    expect(aboutOverflow360).toBe(false);

    // Navigate back to Landing Page
    await page.goto('/');

    // 6. Check zero horizontal overflow on / at 360px
    const overflow360 = await page.evaluate(() => globalThis.document.documentElement.scrollWidth > globalThis.document.documentElement.clientWidth);
    expect(overflow360).toBe(false);

    // 7. Clicking Apply CTA redirects to /apply where form uses Outfit and header keeps Fraunces
    await page.click('[data-testid="landing-apply-btn"]');
    await expect(page).toHaveURL(/\/apply$/);
    await expect(page.locator('h2:has-text("Personal Details")')).toBeVisible();
    const fonts = await page.evaluate(() => ({
      header: globalThis.getComputedStyle(globalThis.document.querySelector('.site-header__title')).fontFamily,
      form: globalThis.getComputedStyle(globalThis.document.querySelector('.font-outfit .form-section__title')).fontFamily
    }));
    expect(fonts.header).toContain('Fraunces');
    expect(fonts.form).toContain('Outfit');
  });
});

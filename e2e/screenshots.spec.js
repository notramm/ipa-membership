import { test, expect } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ARTIFACT_DIR = 'C:/Users/ACER/.gemini/antigravity/brain/53641fdb-f892-4278-a2ae-10031fd4a727';
const DOCS_DIR = path.resolve(__dirname, '../docs/screenshots');

test('capture responsive screenshots at 360px and 1366px', async ({ page }) => {
  // 0. Landing Page at 360px & 1366px
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await expect(page.locator('[data-testid="landing-apply-btn"]')).toBeVisible();
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'landing-360px.png'), fullPage: true });
  await page.screenshot({ path: path.join(DOCS_DIR, 'landing-360px.png'), fullPage: true });

  await page.setViewportSize({ width: 1366, height: 768 });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'landing-1366px.png'), fullPage: true });
  await page.screenshot({ path: path.join(DOCS_DIR, 'landing-1366px.png'), fullPage: true });

  // 1. Form Step 1 at 360px
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/apply');
  await expect(page.locator('.site-header__title')).toBeVisible();
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'apply-step1-360px.png'), fullPage: true });
  await page.screenshot({ path: path.join(DOCS_DIR, 'apply-step1-360px.png'), fullPage: true });

  // 2. Form Step 1 at 1366px
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'apply-step1-1366px.png'), fullPage: true });
  await page.screenshot({ path: path.join(DOCS_DIR, 'apply-step1-1366px.png'), fullPage: true });

  // 3. Terms Page at 360px & 1366px
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/terms');
  await expect(page.locator('h1')).toContainText('TERMS AND CONDITIONS');
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'terms-360px.png'), fullPage: true });
  await page.screenshot({ path: path.join(DOCS_DIR, 'terms-360px.png'), fullPage: true });

  await page.setViewportSize({ width: 1366, height: 768 });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'terms-1366px.png'), fullPage: true });
  await page.screenshot({ path: path.join(DOCS_DIR, 'terms-1366px.png'), fullPage: true });

  // 4. Admin Login
  await page.goto('/admin/login');
  await page.fill('#email', 'admin-e2e@example.com');
  await page.fill('#password', 'superpassword123456');
  await page.click('button:has-text("Log In")');
  await expect(page).toHaveURL(/\/admin\/applications/);

  // 5. Admin List at 1366px & 360px
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'admin-list-1366px.png'), fullPage: true });
  await page.screenshot({ path: path.join(DOCS_DIR, 'admin-list-1366px.png'), fullPage: true });

  await page.setViewportSize({ width: 360, height: 740 });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'admin-list-360px.png'), fullPage: true });
  await page.screenshot({ path: path.join(DOCS_DIR, 'admin-list-360px.png'), fullPage: true });

  // 6. Admin Detail at 1366px & 360px
  const viewLink = page.locator('a:has-text("View")').first();
  if (await viewLink.isVisible()) {
    await viewLink.click();
    await expect(page).toHaveURL(/\/admin\/applications\//);

    await page.setViewportSize({ width: 1366, height: 768 });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'admin-detail-1366px.png'), fullPage: true });
    await page.screenshot({ path: path.join(DOCS_DIR, 'admin-detail-1366px.png'), fullPage: true });

    await page.setViewportSize({ width: 360, height: 740 });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'admin-detail-360px.png'), fullPage: true });
    await page.screenshot({ path: path.join(DOCS_DIR, 'admin-detail-360px.png'), fullPage: true });

    // 7. Press ID Card View at 1366px & 360px
    await page.click('a:has-text("Print ID")');
    await expect(page).toHaveURL(/\/id-card$/);
    await expect(page.locator('[aria-label="Press ID Card Front"]')).toBeVisible();

    await page.setViewportSize({ width: 1366, height: 768 });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'id-card-1366px.png'), fullPage: true });
    await page.screenshot({ path: path.join(DOCS_DIR, 'id-card-1366px.png'), fullPage: true });

    await page.setViewportSize({ width: 360, height: 740 });
    await page.screenshot({ path: path.join(ARTIFACT_DIR, 'id-card-360px.png'), fullPage: true });
    await page.screenshot({ path: path.join(DOCS_DIR, 'id-card-360px.png'), fullPage: true });
  }
});

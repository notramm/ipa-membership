import { test, expect } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('Mobile Form Submission at 360px width', () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test('submits application at 360px width and verifies success screen', async ({ page }) => {
    page.on('console', msg => console.log('BROWSER CONSOLE:', msg.text()));
    page.on('response', async res => {
      if (res.url().includes('/api/')) {
        console.log('API RESPONSE:', res.status(), res.url(), await res.text().catch(() => ''));
      }
    });

    // 1. Visit /apply
    await page.goto('/apply');
    await expect(page.locator('.site-header__title')).toBeVisible();

    // 2. Step 1: Personal Details
    await page.fill('#fullName', 'Siddharth Roy');
    await page.fill('#dateOfBirth', '1996-08-15');
    await page.check('input[value="MALE"]');
    await page.fill('#pan', 'ABCDE1234F');
    await page.fill('#contactNo', '+919876543210');
    await page.fill('#email', 'siddharth@example.com');
    await page.fill('#address', 'Flat 402, Greenfield Apartments, Bengaluru');
    await page.fill('#country', 'India');
    await page.fill('#profession', 'Journalist');

    // Attach Photo & Signature
    const photoPath = path.resolve(__dirname, 'fixtures/photo.jpg');
    const signaturePath = path.resolve(__dirname, 'fixtures/signature.png');

    const fileInputs = page.locator('input[type="file"]');
    await fileInputs.nth(0).setInputFiles(photoPath);
    await fileInputs.nth(1).setInputFiles(signaturePath);

    // Proceed to Step 2
    await page.click('button:has-text("Next: Background →")');

    // 3. Step 2: Background
    await expect(page.locator('h2:has-text("Office Details")')).toBeVisible();
    await page.fill('#joinReason', 'I wish to actively participate in investigative reporting and social work.');
    await page.click('button:has-text("Next: Terms & Declaration →")');

    // 4. Step 3: Terms & Declaration
    await expect(page.locator('h2:has-text("Terms and Conditions")')).toBeVisible();
    await page.check('input[name="termsAccepted"]');
    await page.check('input[name="privacyConsented"]');
    await page.check('input[name="ageConfirmed"]');
    await page.check('input[name="noCriminalBackgroundDeclared"]');
    await page.fill('#declarationName', 'siddharth roy');
    await page.fill('#place', 'Bengaluru');

    // Proceed to Review
    await page.click('button:has-text("Review Application →")');

    // 5. Review Step
    await expect(page.locator('h2:has-text("Review Your Application")')).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Siddharth Roy', exact: true })).toBeVisible();
    await expect(page.locator('text=****234F')).toBeVisible();

    // Submit
    await page.click('button:has-text("Submit Application")');

    // 6. Success Screen
    await expect(page).toHaveURL(/\/apply\/success/);
    await expect(page.locator('h1:has-text("Form Submitted")')).toBeVisible();
    await expect(page.locator('.success-box__sr')).toHaveText(/^IPA-\d{4}-\d{6}$/);
    await expect(page.locator('.success-box__note')).toContainText('you are not yet a member');
  });
});

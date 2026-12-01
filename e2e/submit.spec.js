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
    await page.fill('#aadharNumber', '123456789012');
    await page.fill('#pan', 'ABCDE1234F');
    await page.fill('#contactNo', '+919876543210');
    await page.fill('#email', 'siddharth@example.com');
    await page.fill('#address', 'Flat 402, Greenfield Apartments, Bengaluru');
    await page.fill('#country', 'India');
    await page.fill('#profession', 'Journalist');

    // Attach Photo, Aadhar & Signature (leaving optional PAN card omitted)
    const photoPath = path.resolve(__dirname, 'fixtures/photo.jpg');
    const signaturePath = path.resolve(__dirname, 'fixtures/signature.png');

    const fileInputs = page.locator('input[type="file"]');
    await fileInputs.nth(0).setInputFiles(photoPath);
    await fileInputs.nth(1).setInputFiles(signaturePath);
    await fileInputs.nth(3).setInputFiles(signaturePath);

    // Proceed to Step 2
    await page.click('button:has-text("Next: Background →")');

    // 3. Step 2: Background
    await expect(page.locator('h2:has-text("Office Details")')).toBeVisible();
    await page.fill('#joinReason', 'I wish to actively participate in investigative reporting and social work.');
    await page.fill('#ref-name-0', 'Dr. Ramesh Gupta');
    await page.fill('#ref-contact-0', '+919811122233');
    await page.fill('#ref-name-1', 'Sunita Sharma');
    await page.fill('#ref-contact-1', '+919822233344');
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

  test('supports both typing and selecting via custom DatePicker popover', async ({ page }) => {
    await page.goto('/apply');

    // 1. Direct typing
    await page.fill('#dateOfBirth', '18/04/1992');
    await expect(page.locator('#dateOfBirth')).toHaveValue('18/04/1992');

    // 2. Open calendar popup
    await page.click('button[aria-label="Open calendar to select date"]');
    await expect(page.locator('.date-picker-popover')).toBeVisible();

    // 3. Select month and year via dropdowns
    await page.selectOption('select[aria-label="Select month"]', '9'); // October
    await page.selectOption('select[aria-label="Select year"]', '1994');

    // 4. Click day 25
    await page.click('button.date-picker-day[data-date="1994-10-25"]');

    // Popover closes and input is updated
    await expect(page.locator('.date-picker-popover')).not.toBeVisible();
    await expect(page.locator('#dateOfBirth')).toHaveValue('25/10/1994');
  });

  test('displays prominent error alerts on failed validation and submission', async ({ page }) => {
    await page.goto('/apply');

    // 1. Try to advance on Step 1 without filling anything
    await page.click('button:has-text("Next: Background →")');
    // Prominent error notice in form-nav
    const nextBtn = page.locator('button:has-text("Next: Background →")');
    await expect(page.locator('.form-nav .alert--error')).toBeVisible();
    await expect(page.locator('.form-nav .alert--error')).toContainText('Please fill in all required fields');
    // Button is disabled while error is active
    await expect(nextBtn).toBeDisabled();

    // 2. Fill personal fields
    await page.fill('#fullName', 'Anil Sharma');
    await page.fill('#dateOfBirth', '1990-01-01');
    await page.check('input[value="MALE"]');
    await page.fill('#aadharNumber', '123456789012');
    await page.fill('#contactNo', '+919876543210');
    await page.fill('#email', 'anil@example.com');
    await page.fill('#address', 'Test Street, New Delhi');
    await page.fill('#country', 'India');
    await page.fill('#profession', 'Officer');

    // Button re-enables once text errors are resolved
    await expect(nextBtn).toBeEnabled();

    // 3. Try to advance without photo/signature
    await nextBtn.click();
    // Top banner alert shows photograph required and button is disabled
    await expect(page.locator('.alert--prominent .alert__title')).toContainText('Photograph Required');
    await expect(nextBtn).toBeDisabled();

    // 4. Attach required images (photo, aadhar, signature) — error clears automatically and button re-enables
    const photoPath = path.resolve(__dirname, 'fixtures/photo.jpg');
    const signaturePath = path.resolve(__dirname, 'fixtures/signature.png');
    const fileInputs = page.locator('input[type="file"]');
    await fileInputs.nth(0).setInputFiles(photoPath);
    await fileInputs.nth(1).setInputFiles(signaturePath);
    await fileInputs.nth(3).setInputFiles(signaturePath);

    // Error alert disappears as soon as user works on the error
    await expect(page.locator('.alert--prominent')).not.toBeVisible();
    await expect(nextBtn).toBeEnabled();
  });
});


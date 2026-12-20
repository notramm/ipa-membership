import { test, expect } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { seedAdmin } from '../server/scripts/seedAdmin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('Full E2E Flow: submit -> admin login -> search -> view -> print -> delete', () => {
  const adminEmail = 'admin-e2e@example.com';
  const adminPassword = 'superpassword123456';
  const applicantName = 'Kavita ' + Math.random().toString(36).replace(/[^a-zA-Z]/g, '').slice(0, 6);

  test.beforeAll(async () => {
    await seedAdmin(adminEmail, 'E2E Admin', adminPassword);
  });

  test('completes full public and admin lifecycle', async ({ page }) => {
    // ----------------------------------------------------
    // 1. Public Submission
    // ----------------------------------------------------
    await page.goto('/apply');
    await expect(page.locator('.site-header__title')).toBeVisible();

    // Fill Step 1
    await page.fill('#fullName', applicantName);
    await page.fill('#dateOfBirth', '1995-10-10');
    await page.check('input[value="FEMALE"]');
    await page.fill('#aadharNumber', '123456789012');
    await page.fill('#pan', 'ABCDE7777K');
    await page.fill('#contactNo', '+919876543210');
    await page.fill('#email', 'kavita@example.com');
    await page.fill('#address', 'Plot 104, Jubilee Hills, Hyderabad');
    await page.fill('#country', 'India');
    await page.fill('#profession', 'Senior Journalist');

    const photoPath = path.resolve(__dirname, 'fixtures/photo.jpg');
    const signaturePath = path.resolve(__dirname, 'fixtures/signature.png');

    const fileInputs = page.locator('input[type="file"]');
    await fileInputs.nth(0).setInputFiles(photoPath);
    await fileInputs.nth(1).setInputFiles(signaturePath);
    await fileInputs.nth(2).setInputFiles(signaturePath);

    // Verify language toggle switches UI to Hindi, Marathi, and back to English
    await page.click('[data-testid="lang-hi"]');
    await expect(page.locator('.site-header__title')).toContainText('भारतीय प्रेस एसोसिएशन');
    await page.click('[data-testid="lang-mr"]');
    await expect(page.locator('.site-header__title')).toContainText('भारतीय प्रेस असोसिएशन');
    await page.click('[data-testid="lang-en"]');
    await expect(page.locator('.site-header__title')).toContainText('INDIAN PRESS ASSOCIATION');

    await page.click('button:has-text("Next: Background →")');

    // Fill Step 2
    await expect(page.locator('h2:has-text("Office Details")')).toBeVisible();
    await page.fill('#joinReason', 'Advancing ethical media and community-driven reportage.');
    await page.fill('#ref-name-0', 'Dr. Ramesh Gupta');
    await page.fill('#ref-contact-0', '+919811122233');
    await page.click('button:has-text("+ Add Another Reference")');
    await page.fill('#ref-name-1', 'Sunita Sharma');
    await page.fill('#ref-contact-1', '+919822233344');
    await page.click('button:has-text("Next: Terms & Declaration →")');

    // Fill Step 3
    await expect(page.locator('h2:has-text("Terms and Conditions")')).toBeVisible();
    await page.check('input[name="termsAccepted"]');
    await page.check('input[name="privacyConsented"]');
    await page.check('input[name="ageConfirmed"]');
    await page.check('input[name="noCriminalBackgroundDeclared"]');
    await page.fill('#declarationName', applicantName.toLowerCase());
    await page.fill('#place', 'Hyderabad');

    await page.click('button:has-text("Review Application →")');

    // Review & Submit
    await expect(page.locator('h2:has-text("Review Your Application")')).toBeVisible();
    await expect(page.getByRole('cell', { name: applicantName, exact: true })).toBeVisible();
    await page.click('button:has-text("Submit Application")');

    // Assert Success Screen
    await expect(page).toHaveURL(/\/apply\/success/);
    const srNo = await page.locator('.success-box__sr').innerText();
    expect(srNo).toMatch(/^IPA-\d{4}-\d{6}$/);

    // ----------------------------------------------------
    // 2. Admin Login
    // ----------------------------------------------------
    await page.goto('/admin/login');
    await expect(page.locator('h2:has-text("Admin Login")')).toBeVisible();

    await page.fill('#email', adminEmail);
    await page.fill('#password', adminPassword);
    await page.click('button:has-text("Log In")');

    // Redirected to /admin/applications
    await expect(page).toHaveURL(/\/admin\/applications/);
    await expect(page.locator('h2:has-text("Submitted Applications")')).toBeVisible();

    // Verify session persistence on page refresh
    await page.reload();
    await expect(page).toHaveURL(/\/admin\/applications/);
    await expect(page.locator('h2:has-text("Submitted Applications")')).toBeVisible();

    // Verify navigating to /admin/login while authenticated redirects to /admin/applications
    await page.goto('/admin/login');
    await expect(page).toHaveURL(/\/admin\/applications/);
    await expect(page.locator('h2:has-text("Submitted Applications")')).toBeVisible();

    // ----------------------------------------------------
    // 3. Name Search
    // ----------------------------------------------------
    await page.fill('input[placeholder="Search by applicant name…"]', 'kavita');
    await page.waitForTimeout(400); // debounce wait

    const tableRow = page.locator('table tbody tr').first();
    await expect(tableRow).toContainText(srNo);
    await expect(tableRow).toContainText(applicantName);

    // Verify photo thumbnail in table and test modal preview from list
    const photoThumbnail = tableRow.locator('button[aria-label*="Preview photograph"]');
    await expect(photoThumbnail).toBeVisible();
    await photoThumbnail.click();
    await expect(page.locator('[role="dialog"]')).toBeVisible();
    await expect(page.locator('[role="dialog"] h3')).toContainText('Photo Preview');
    await page.click('[role="dialog"] button:has-text("Close")');
    await expect(page.locator('[role="dialog"]')).not.toBeVisible();

    // ----------------------------------------------------
    // 4. View Detail
    // ----------------------------------------------------
    await tableRow.locator('a:has-text("View")').click();
    await expect(page).toHaveURL(/\/admin\/applications\//);

    // Assert applicant details and masked PAN
    await expect(page.locator('h2')).toContainText(srNo);
    await expect(page.locator('text=****777K')).toBeVisible();
    await expect(page.locator('img[alt="Applicant"]').first()).toBeVisible();
    await expect(page.locator('img[alt="Aadhar Card"]')).toBeVisible();
    await expect(page.locator('img[alt="PAN Card"]')).toBeVisible();

    // Verify click to zoom / preview photograph in detail view
    await page.click('div[aria-label="Enlarge applicant photograph"]');
    await expect(page.locator('[role="dialog"]')).toBeVisible();
    await expect(page.locator('[role="dialog"] h3')).toContainText('Photograph');
    await page.click('[role="dialog"] button:has-text("Close")');
    await expect(page.locator('[role="dialog"]')).not.toBeVisible();

    // Reveal PAN
    await page.click('button:has-text("Reveal PAN")');
    await expect(page.locator('text=ABCDE7777K')).toBeVisible();

    // Verify Admin Detail Sections 2 & 3 translate to Hindi, Marathi & back and show confirmed consents
    await expect(page.locator('h3:has-text("3. Declaration & Consents")')).toBeVisible();
    await page.click('[data-testid="lang-hi"]');
    await expect(page.locator('h3:has-text("2. पृष्ठभूमि और शिक्षा")')).toBeVisible();
    await expect(page.locator('h3:has-text("3. घोषणा और सहमति")')).toBeVisible();
    await page.click('[data-testid="lang-mr"]');
    await expect(page.locator('h3:has-text("2. पार्श्वभूमी आणि शिक्षण")')).toBeVisible();
    await expect(page.locator('h3:has-text("3. घोषणापत्र आणि संमती")')).toBeVisible();
    await page.click('[data-testid="lang-en"]');

    // ----------------------------------------------------
    // 5. Printable A4 View & Press ID Card
    // ----------------------------------------------------
    await page.click('a:has-text("Print ID")');
    await expect(page).toHaveURL(/\/id-card$/);
    await expect(page.locator('[aria-label="Press ID Card Front"]')).toBeVisible();
    await expect(page.locator('[aria-label="Press ID Card Back"]')).toBeVisible();
    await expect(page.locator('img[alt="Authorised Signature"]')).toBeVisible();
    await expect(page.locator('[aria-label^="QR code linking to http"]')).toBeVisible();
    await expect(page.locator('[aria-label="Press ID Card Front"]')).toContainText('(MIRA BHAYANDAR)');
    await expect(page.locator('[aria-label="Press ID Card Front"]')).toContainText(srNo);
    await expect(page.locator('[aria-label="Press ID Card Front"]')).toContainText(applicantName);
    await page.fill('#id-card-post', 'Maharashtra Vice President');
    await expect(page.locator('[aria-label="Press ID Card Front"]')).toContainText('Post : Maharashtra Vice President');
    await page.click('a:has-text("Back to Application")');
    await expect(page).toHaveURL(/\/admin\/applications\/[^/]+$/);

    await page.click('a:has-text("Printable A4 View")');
    await expect(page).toHaveURL(/\/print$/);
    await expect(page.locator('text=MEMBERSHIP REGISTRATION FORM')).toBeVisible();
    await expect(page.locator(`text=${srNo}`)).toBeVisible();
    await expect(page.locator('text=Signature of Chairman')).toBeVisible();
    await expect(page.locator('text=Signature of Secretary')).toBeVisible();

    // ----------------------------------------------------
    // 6. Delete
    // ----------------------------------------------------
    await page.click('a:has-text("Back to Application")');
    await page.click('button:has-text("Delete")');

    // Confirm dialog
    await expect(page.locator('text=Confirm Application Deletion')).toBeVisible();
    await expect(page.getByRole('dialog').getByText(srNo)).toBeVisible();
    await page.click('button:has-text("Yes, Delete Permanently")');

    // Redirected back to list
    await expect(page).toHaveURL(/\/admin\/applications/);
    await page.fill('input[placeholder="Search by applicant name…"]', applicantName);
    await page.waitForTimeout(500);

    await expect(page.locator(`text=${srNo}`)).not.toBeVisible();
    await expect(page.locator('text=No applications match your search.')).toBeVisible();
  });
});

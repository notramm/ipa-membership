import { test, expect } from '@playwright/test';
import crypto from 'node:crypto';
import { seedAdmin } from '../server/scripts/seedAdmin.js';

test.describe('Auth Error Text, Cache-Control, and Admin Detail/Print Fields', () => {
  const adminEmail = 'admin-e2e@example.com';
  const adminPassword = 'superpassword123456';

  test.beforeAll(async () => {
    await seedAdmin(adminEmail, 'E2E Admin', adminPassword);
  });

  test('public routes (/, /aboutus, /apply) produce zero console or page errors', async ({ page }) => {
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', err => pageErrors.push(err.message));

    for (const route of ['/', '/aboutus', '/apply', '/terms', '/privacy']) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test('verifies login error message, no-store headers, and admin detail/print views', async ({ page }) => {
    const consoleErrors = [];
    const pageErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', err => pageErrors.push(err.message));

    // 1. Failed login shows exact generic message
    await page.goto('/admin/login');
    await page.fill('#email', adminEmail);
    await page.fill('#password', 'wrong-password-attempt');
    await page.click('button:has-text("Log In")');
    await expect(page.locator('.alert--error')).toContainText(
      'Incorrect email or password, or too many attempts. Wait 15 minutes and try again.'
    );
    // Clear expected 401 browser console log from invalid login test before checking subsequent pages
    consoleErrors.length = 0;

    // 2. Valid login and verify no-store on /auth/me & /admin/applications
    await page.fill('#password', adminPassword);
    const [loginResponse] = await Promise.all([
      page.waitForResponse(r => r.url().includes('/api/v1/auth/login') && r.request().method() === 'POST'),
      page.click('button:has-text("Log In")')
    ]);
    expect(loginResponse.headers()['cache-control']).toBe('no-store');
    await expect(page).toHaveURL(/\/admin\/applications/);

    const meRes = await page.request.get('/api/v1/auth/me');
    expect(meRes.headers()['cache-control']).toBe('no-store');
    const listRes = await page.request.get('/api/v1/admin/applications');
    expect(listRes.headers()['cache-control']).toBe('no-store');

    // 3. Verify detail page and print view render cleanly without removed fields
    const mockId = crypto.randomUUID();
    await page.route(`**/api/v1/admin/applications/${mockId}`, async route => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'Cache-Control': 'no-store' },
        body: JSON.stringify({
          data: {
            id: mockId,
            srNo: 'IPA-2026-999999',
            createdAt: '2026-12-08T10:00:00.000Z',
            fullName: 'Aarav Kulkarni',
            dateOfBirth: '1992-04-10',
            sex: 'MALE',
            aadharNumber: '123456789012',
            panMasked: '****123F',
            hasPan: true,
            contactNo: '+919876543210',
            email: 'aarav@example.com',
            address: '10 Mira Road, Thane',
            country: 'India',
            profession: 'Reporter',
            nativePlace: 'Pune',
            officeAddressContact: 'Mira Bhayandar Press Bureau',
            educationalQualification: 'M.A. Journalism',
            joinReason: 'Dedicated to ethical journalism and community reporting.',
            referencesText: '1. Meera Joshi (+919811112222)\n2. Rohan Shah (+919833334444)',
            declarationName: 'Aarav Kulkarni',
            place: 'Mira Bhayandar',
            declaredOn: '2026-12-08',
            ageConfirmed: true,
            noCriminalBackgroundDeclared: true,
            termsAccepted: true,
            privacyConsented: true,
            files: []
          }
        })
      });
    });

    // Stub image requests for mockId so no 404 console errors occur for nonexistent files
    await page.route(`**/api/v1/admin/applications/${mockId}/files/*`, async route => {
      await route.fulfill({
        status: 200,
        contentType: 'image/png',
        body: Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
          'base64'
        )
      });
    });

    await page.goto(`/admin/applications/${mockId}`);
    await expect(page.locator('text=Aarav Kulkarni').first()).toBeVisible();
    await expect(page.locator('text=Dedicated to ethical journalism and community reporting.')).toBeVisible();

    await page.goto(`/admin/applications/${mockId}/print`);
    await expect(page.locator('text=Aarav Kulkarni').first()).toBeVisible();
    await expect(page.locator('text=Dedicated to ethical journalism and community reporting.')).toBeVisible();

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});

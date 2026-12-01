import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { app } from '../src/app.js';
import { pool } from '../src/db/pool.js';
import { seedAdmin } from '../scripts/seedAdmin.js';
import { ensureBucket } from '../src/storage/s3Storage.js';
import { CURRENT_TERMS_VERSION, CURRENT_PRIVACY_VERSION } from '@ipa/shared';

describe('Admin & Auth API', () => {
  const adminEmail = 'admin-test@example.com';
  const adminPassword = 'supersecretadminpassword123';
  let adminSessionCookie;
  let adminCsrfToken;
  let testAppId;

  beforeAll(async () => {
    await ensureBucket();
    await seedAdmin(adminEmail, 'Test Admin User', adminPassword);

    // Create a sample submitted application for admin tests
    const photoBuffer = await sharp({
      create: { width: 400, height: 400, channels: 3, background: { r: 50, g: 100, b: 150 } }
    }).jpeg().toBuffer();

    const signatureBuffer = await sharp({
      create: { width: 200, height: 100, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }
    }).png().toBuffer();

    const idempotencyKey = crypto.randomUUID();
    const res = await request(app)
      .post('/api/v1/applications')
      .set('Idempotency-Key', idempotencyKey)
      .field('data', JSON.stringify({
        fullName: 'Bikash Mukherjee',
        dateOfBirth: '1990-03-20',
        sex: 'MALE',
        aadharNumber: '123456789012',
        pan: 'ABCDE9876F',
        contactNo: '+919876543210',
        email: 'bikash@example.com',
        address: '88 Park Circus, Kolkata',
        country: 'India',
        profession: 'Editor',
        joinReason: 'Dedication to truth and freedom of expression in society.',
        declarationName: 'bikash mukherjee',
        place: 'Kolkata',
        ageConfirmed: true,
        noCriminalBackgroundDeclared: true,
        termsAccepted: true,
        termsVersion: CURRENT_TERMS_VERSION,
        privacyConsented: true,
        privacyVersion: CURRENT_PRIVACY_VERSION
      }))
      .attach('photo', photoBuffer, 'photo.jpg')
      .attach('signature', signatureBuffer, 'signature.png')
      .attach('aadhar', signatureBuffer, 'aadhar.png');

    expect(res.status).toBe(201);

    const { rows } = await pool.query('SELECT id FROM applications WHERE idempotency_key = $1', [idempotencyKey]);
    testAppId = rows[0].id;
  });

  afterAll(async () => {
    await pool.end();
  });

  it('rejects unauthenticated requests to /api/v1/admin/applications with 401', async () => {
    const res = await request(app).get('/api/v1/admin/applications');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('fails login with wrong password', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: adminEmail, password: 'wrongpassword123' });
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('successfully logs in with valid credentials and sets session cookie', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: adminEmail, password: adminPassword });

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(adminEmail);
    expect(res.body.data).toHaveProperty('csrfToken');

    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    adminSessionCookie = cookies;
    adminCsrfToken = res.body.data.csrfToken;
  });

  it('GET /api/v1/auth/me returns authenticated user details', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', adminSessionCookie);

    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(adminEmail);
  });

  it('enforces helmet security headers across API responses', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(res.headers['content-security-policy']).toBeDefined();
  });

  it('searches applications by name (case-insensitive partial match)', async () => {
    const res = await request(app)
      .get('/api/v1/admin/applications?name=mukher')
      .set('Cookie', adminSessionCookie);

    expect(res.status).toBe(200);
    expect(res.body.data.applications.length).toBeGreaterThanOrEqual(1);
    expect(res.body.data.applications[0].fullName).toBe('Bikash Mukherjee');
  });

  it('treats SQL wildcard % as literal text during search', async () => {
    const res = await request(app)
      .get('/api/v1/admin/applications?name=%')
      .set('Cookie', adminSessionCookie);

    expect(res.status).toBe(200);
    // Should not return all rows unless someone literally has % in their name
    expect(res.body.data.applications.length).toBe(0);
  });

  it('gets application detail with masked PAN', async () => {
    const res = await request(app)
      .get(`/api/v1/admin/applications/${testAppId}`)
      .set('Cookie', adminSessionCookie);

    expect(res.status).toBe(200);
    expect(res.body.data.fullName).toBe('Bikash Mukherjee');
    expect(res.body.data.aadharNumber).toBe('123456789012');
    expect(res.body.data.panMasked).toBe('****876F');
    expect(res.body.data.hasPan).toBe(true);
    expect(res.body.data.ageConfirmed).toBe(true);
    expect(res.body.data.noCriminalBackgroundDeclared).toBe(true);
    expect(res.body.data.termsAccepted).toBe(true);
    expect(res.body.data.privacyConsented).toBe(true);
    expect(res.body.data.files.length).toBe(3);
  });

  it('blocks PAN reveal without CSRF token with 403', async () => {
    const res = await request(app)
      .post(`/api/v1/admin/applications/${testAppId}/pan-reveal`)
      .set('Cookie', adminSessionCookie);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CSRF_INVALID');
  });

  it('reveals decrypted PAN with valid CSRF token', async () => {
    const res = await request(app)
      .post(`/api/v1/admin/applications/${testAppId}/pan-reveal`)
      .set('Cookie', adminSessionCookie)
      .set('X-CSRF-Token', adminCsrfToken);

    expect(res.status).toBe(200);
    expect(res.body.data.pan).toBe('ABCDE9876F');
  });

  it('streams uploaded photo with private cache control header', async () => {
    const res = await request(app)
      .get(`/api/v1/admin/applications/${testAppId}/files/PHOTO`)
      .set('Cookie', adminSessionCookie);

    expect(res.status).toBe(200);
    expect(res.headers['cache-control']).toBe('private, no-store');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['content-type']).toBe('image/jpeg');
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('blocks delete without CSRF token with 403', async () => {
    const res = await request(app)
      .delete(`/api/v1/admin/applications/${testAppId}`)
      .set('Cookie', adminSessionCookie);

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('CSRF_INVALID');
  });

  it('deletes application and files with valid CSRF token', async () => {
    const res = await request(app)
      .delete(`/api/v1/admin/applications/${testAppId}`)
      .set('Cookie', adminSessionCookie)
      .set('X-CSRF-Token', adminCsrfToken);

    expect(res.status).toBe(200);
    expect(res.body.data.success).toBe(true);

    // Verify row is deleted
    const checkRes = await request(app)
      .get(`/api/v1/admin/applications/${testAppId}`)
      .set('Cookie', adminSessionCookie);
    expect(checkRes.status).toBe(404);
  });

  it('requires valid CSRF token to logout and destroys session on logout', async () => {
    // 1. Without CSRF fails with 403
    const failLogout = await request(app)
      .post('/api/v1/auth/logout')
      .set('Cookie', adminSessionCookie);
    expect(failLogout.status).toBe(403);

    // 2. With valid CSRF succeeds and destroys session
    const successLogout = await request(app)
      .post('/api/v1/auth/logout')
      .set('Cookie', adminSessionCookie)
      .set('X-CSRF-Token', adminCsrfToken);
    expect(successLogout.status).toBe(200);

    // 3. Subsequent requests with old session cookie fail with 401
    const checkSession = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', adminSessionCookie);
    expect(checkSession.status).toBe(401);
  });
});

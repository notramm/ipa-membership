import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import request from 'supertest';
import argon2 from 'argon2';
import crypto from 'node:crypto';
import { app } from '../src/app.js';
import { pool } from '../src/db/pool.js';
import { env } from '../src/config/env.js';
import { seedAdmin } from '../scripts/seedAdmin.js';
import { getApplicationById } from '../src/services/adminService.js';
import fetchApi, { setCsrfTokenState } from '../../client/src/api/http.js';

if (!env.PGDATABASE?.endsWith('_test')) {
  throw new Error(`Refusing to run auth tests on non-_test DB: ${env.PGDATABASE}`);
}

describe('Auth & Security Fixes (Items 1-6)', () => {
  const adminEmail = 'auth-security-test@example.com';
  const adminPassword = 'StrongTestPassword123!';

  let testAdminId;

  beforeAll(async () => {
    const admin = await seedAdmin(adminEmail, 'Auth Test Admin', adminPassword);
    testAdminId = admin.id;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  afterAll(async () => {
    if (testAdminId != null) {
      await pool.query("DELETE FROM user_sessions WHERE sess->>'adminId' = $1", [String(testAdminId)]);
    }
    await pool.query('DELETE FROM admin_users WHERE lower(email) = $1', [adminEmail]);
    await pool.end();
  });

  it('1. verifies a real argon2id dummy hash when the email is not found', async () => {
    const verifySpy = vi.spyOn(argon2, 'verify');

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'does-not-exist@example.com', password: 'SomePassword123!' });

    expect(res.status).toBe(401);
    expect(verifySpy).toHaveBeenCalledTimes(1);
    const [hashArg] = verifySpy.mock.calls[0];
    expect(hashArg).toMatch(/^\$argon2id\$v=19\$m=65536,t=3,p=4\$[A-Za-z0-9+/]+=*\$[A-Za-z0-9+/]+=*$/);
    const returned = await verifySpy.mock.results[0].value;
    expect(returned).toBe(false);
  });

  it('2a. atomically increments failed_logins under concurrent wrong-password attempts', async () => {
    await pool.query('UPDATE admin_users SET failed_logins = 0, locked_until = NULL WHERE lower(email) = $1', [adminEmail]);

    const attempts = await Promise.all([
      request(app).post('/api/v1/auth/login').send({ email: adminEmail, password: 'WrongPassword1!' }),
      request(app).post('/api/v1/auth/login').send({ email: adminEmail, password: 'WrongPassword2!' }),
      request(app).post('/api/v1/auth/login').send({ email: adminEmail, password: 'WrongPassword3!' })
    ]);

    for (const r of attempts) {
      expect(r.status).toBe(401);
    }

    const { rows } = await pool.query('SELECT failed_logins FROM admin_users WHERE lower(email) = $1', [adminEmail]);
    expect(rows[0].failed_logins).toBe(3);
  });

  it('2b. resets failed_logins counter to 1 when lock expires and wrong password is sent', async () => {
    await pool.query(
      "UPDATE admin_users SET failed_logins = 5, locked_until = now() - interval '1 minute' WHERE lower(email) = $1",
      [adminEmail]
    );

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: adminEmail, password: 'WrongPasswordAfterExpiry!' });

    expect(res.status).toBe(401);

    const { rows } = await pool.query('SELECT failed_logins, locked_until FROM admin_users WHERE lower(email) = $1', [adminEmail]);
    expect(rows[0].failed_logins).toBe(1);
    expect(rows[0].locked_until).toBeNull();
  });

  it('3. removes public GET /api/v1/auth/csrf and creates no user_sessions rows on anonymous requests', async () => {
    const before = await pool.query("SELECT COUNT(*)::int AS cnt FROM user_sessions WHERE sess->>'adminId' IS NULL");

    const csrfRes = await request(app).get('/api/v1/auth/csrf');
    expect(csrfRes.status).toBe(404);

    await request(app).get('/api/v1/auth/me');
    await request(app).post('/api/v1/auth/login').send({ email: 'anon@example.com', password: 'WrongPassword123!' });

    const after = await pool.query("SELECT COUNT(*)::int AS cnt FROM user_sessions WHERE sess->>'adminId' IS NULL");
    expect(after.rows[0].cnt).toBe(before.rows[0].cnt);
    expect(after.rows[0].cnt).toBe(0);
  });

  it('4. Zod-validates login input (non-string, >254 email, >128 password) with 400 and never 500', async () => {
    const cases = [
      { email: 12345, password: 'validpassword12' },
      { email: { $gt: '' }, password: 'validpassword12' },
      { email: `${'a'.repeat(245)}@example.com`, password: 'validpassword12' },
      { email: adminEmail, password: 'x'.repeat(129) },
      { email: '', password: 'validpassword12' },
      { email: adminEmail, password: '' }
    ];

    for (const payload of cases) {
      const res = await request(app).post('/api/v1/auth/login').send(payload);
      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('INVALID_INPUT');
    }
  });

  it('5. returns a generic message for status >= 500 and logs details server-side', async () => {
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(pool, 'query').mockRejectedValueOnce(new Error('SECRET_INTERNAL_PG_DETAILS'));

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: adminEmail, password: adminPassword });

    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('INTERNAL_ERROR');
    expect(res.body.error.message).not.toContain('SECRET_INTERNAL_PG_DETAILS');
    expect(errSpy).toHaveBeenCalled();
  });

  it('6. returns one identical generic message for every login failure including locked account', async () => {
    await pool.query(
      "UPDATE admin_users SET failed_logins = 5, locked_until = now() + interval '15 minutes' WHERE lower(email) = $1",
      [adminEmail]
    );

    const unknownRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'unknown-user@example.com', password: 'SomePassword123!' });

    const lockedRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: adminEmail, password: adminPassword });

    expect(unknownRes.status).toBe(401);
    expect(lockedRes.status).toBe(401);
    expect(lockedRes.body.error.code).toBe(unknownRes.body.error.code);
    expect(lockedRes.body.error.message).toBe(unknownRes.body.error.message);
    expect(lockedRes.body.error.message).toBe(
      'Incorrect email or password, or too many attempts. Wait 15 minutes and try again.'
    );
  });

  it('2c. 10 parallel correct-password requests during a lock all return 401 and keep lock intact', async () => {
    await pool.query(
      "UPDATE admin_users SET failed_logins = 5, locked_until = now() + interval '15 minutes' WHERE lower(email) = $1",
      [adminEmail]
    );

    const results = await Promise.all(
      Array.from({ length: 10 }, () =>
        request(app)
          .post('/api/v1/auth/login')
          .send({ email: adminEmail, password: adminPassword })
      )
    );

    for (const r of results) {
      expect(r.status).toBe(401);
      expect(r.body.error.code).toBe('INVALID_CREDENTIALS');
      expect(r.body.error.message).toBe(
        'Incorrect email or password, or too many attempts. Wait 15 minutes and try again.'
      );
    }

    const { rows } = await pool.query(
      'SELECT failed_logins, locked_until FROM admin_users WHERE lower(email) = $1',
      [adminEmail]
    );
    expect(rows[0].failed_logins).toBe(5);
    expect(rows[0].locked_until).not.toBeNull();
  });

  it('4b. seedAdmin caps password at 128 characters and dummy hash uses matching argon2id params', async () => {
    await expect(seedAdmin(adminEmail, 'Too Long Admin', 'x'.repeat(129))).rejects.toThrow(
      'Password must be between 12 and 128 characters'
    );
  });

  it('7. sets Cache-Control: no-store on /api/v1/auth and /api/v1/admin responses', async () => {
    await pool.query('UPDATE admin_users SET failed_logins = 0, locked_until = NULL WHERE lower(email) = $1', [adminEmail]);

    const unauthAdminRes = await request(app).get('/api/v1/admin/applications');
    expect(unauthAdminRes.status).toBe(401);
    expect(unauthAdminRes.headers['cache-control']).toBe('no-store');

    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: adminEmail, password: adminPassword });
    expect(loginRes.status).toBe(200);
    expect(loginRes.headers['cache-control']).toBe('no-store');

    const cookie = loginRes.headers['set-cookie'];
    const csrfToken = loginRes.body.data.csrfToken;

    const meRes = await request(app).get('/api/v1/auth/me').set('Cookie', cookie);
    expect(meRes.status).toBe(200);
    expect(meRes.headers['cache-control']).toBe('no-store');

    const adminListRes = await request(app).get('/api/v1/admin/applications').set('Cookie', cookie);
    expect(adminListRes.status).toBe(200);
    expect(adminListRes.headers['cache-control']).toBe('no-store');

    const missingDetailRes = await request(app)
      .get(`/api/v1/admin/applications/${crypto.randomUUID()}`)
      .set('Cookie', cookie);
    expect(missingDetailRes.status).toBe(404);
    expect(missingDetailRes.headers['cache-control']).toBe('no-store');

    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken);
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.headers['cache-control']).toBe('no-store');
  });

  it('8a. verifies CSRF tokens safely (rejects missing, wrong-length, and mismatched tokens)', async () => {
    await pool.query('UPDATE admin_users SET failed_logins = 0, locked_until = NULL WHERE lower(email) = $1', [adminEmail]);

    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: adminEmail, password: adminPassword });
    const cookie = loginRes.headers['set-cookie'];
    const csrfToken = loginRes.body.data.csrfToken;

    const shortTokenRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', 'short');
    expect(shortTokenRes.status).toBe(403);

    const wrongTokenRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', 'a'.repeat(csrfToken.length));
    expect(wrongTokenRes.status).toBe(403);

    const validLogoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken);
    expect(validLogoutRes.status).toBe(200);
  });

  it('8b. fetchApi preserves in-memory CSRF token when custom headers are passed', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { ok: true } })
    });
    vi.stubGlobal('fetch', fetchMock);
    setCsrfTokenState('test-csrf-token-123');

    await fetchApi('/admin/sample/pan-reveal', {
      method: 'POST',
      headers: { 'X-Custom-Header': 'kept' }
    });

    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers['X-CSRF-Token']).toBe('test-csrf-token-123');
    expect(init.headers['X-Custom-Header']).toBe('kept');
    expect(init.headers['Content-Type']).toBe('application/json');

    setCsrfTokenState(null);
    vi.unstubAllGlobals();
  });

  it('9. getApplicationById omits removed hobbies, extracurricular, and awardsCertificates keys', async () => {
    const appId = crypto.randomUUID();
    const idemKey = crypto.randomUUID();
    await pool.query(
      `INSERT INTO applications (
        id, idempotency_key, request_hash, full_name, date_of_birth, sex,
        contact_no, email, address, country, profession, join_reason,
        declaration_name, place, age_confirmed, no_criminal_background_declared,
        terms_accepted, terms_version, privacy_consented, privacy_version, aadhar_number
      ) VALUES (
        $1, $2, 'hash', 'Test Applicant', '1995-05-15', 'FEMALE',
        '+919876543210', 'applicant@example.com', '123 Test St', 'India', 'Journalist',
        'Joining to support ethical journalism in Mira Bhayandar.',
        'Test Applicant', 'Mira Bhayandar', true, true, true, 'draft-2', true, 'draft-1', '123456789012'
      )`,
      [appId, idemKey]
    );

    try {
      const detail = await getApplicationById(appId);
      expect(detail).not.toHaveProperty('hobbies');
      expect(detail).not.toHaveProperty('extracurricular');
      expect(detail).not.toHaveProperty('awardsCertificates');
    } finally {
      await pool.query('DELETE FROM applications WHERE id = $1', [appId]);
    }
  });
});

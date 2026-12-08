import crypto from 'node:crypto';
import argon2 from 'argon2';
import { z } from 'zod';
import { pool } from '../db/pool.js';
import { getOrCreateCsrfToken } from '../middleware/csrf.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOGIN_FAILURE_MESSAGE = 'Incorrect email or password, or too many attempts. Wait 15 minutes and try again.';

const DUMMY_PASSWORD_HASH = await argon2.hash(crypto.randomBytes(32).toString('hex'), {
  type: argon2.argon2id,
  memoryCost: 65536,
  timeCost: 3
});

const loginSchema = z.object({
  email: z.string().trim().min(1).max(254),
  password: z.string().min(1).max(128)
});

export async function login(req, email, password) {
  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) {
    const err = new Error('Email and password are required');
    err.status = 400;
    err.code = 'INVALID_INPUT';
    throw err;
  }

  const cleanEmail = parsed.data.email.toLowerCase();
  const inputPassword = parsed.data.password;

  const { rows } = await pool.query(
    'SELECT id, email, full_name, password_hash, failed_logins, locked_until FROM admin_users WHERE lower(email) = $1',
    [cleanEmail]
  );

  const user = rows[0];

  // If user not found, perform real dummy hash verify to mitigate timing attacks, then throw generic 401
  if (!user) {
    await argon2.verify(DUMMY_PASSWORD_HASH, inputPassword);
    const err = new Error(LOGIN_FAILURE_MESSAGE);
    err.status = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  // Check lockout (return the same generic error to avoid account/lockout enumeration)
  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    await argon2.verify(DUMMY_PASSWORD_HASH, inputPassword);
    const err = new Error(LOGIN_FAILURE_MESSAGE);
    err.status = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  // Verify argon2 password
  const passwordValid = await argon2.verify(user.password_hash, inputPassword);

  if (!passwordValid) {
    await pool.query(
      `UPDATE admin_users
       SET
         failed_logins = CASE
           WHEN locked_until IS NOT NULL AND locked_until <= now() THEN 1
           ELSE failed_logins + 1
         END,
         locked_until = CASE
           WHEN (CASE WHEN locked_until IS NOT NULL AND locked_until <= now() THEN 1 ELSE failed_logins + 1 END) >= $1
             THEN now() + interval '15 minutes'
           ELSE NULL
         END
       WHERE id = $2`,
      [MAX_FAILED_ATTEMPTS, user.id]
    );

    const err = new Error(LOGIN_FAILURE_MESSAGE);
    err.status = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  // Reset failed logins on successful authentication only if account is not currently locked
  const { rows: unlockedRows } = await pool.query(
    'UPDATE admin_users SET failed_logins = 0, locked_until = NULL WHERE id = $1 AND (locked_until IS NULL OR locked_until <= now()) RETURNING id',
    [user.id]
  );
  if (unlockedRows.length === 0) {
    const err = new Error(LOGIN_FAILURE_MESSAGE);
    err.status = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  // Regenerate session to prevent session fixation
  if (req.session) {
    await new Promise((resolve, reject) => {
      req.session.regenerate((err) => {
        if (err) return reject(err);
        req.session.adminId = user.id;
        req.session.createdAt = Date.now();
        getOrCreateCsrfToken(req);
        req.session.save(saveErr => {
          if (saveErr) return reject(saveErr);
          resolve();
        });
      });
    });
  }

  return {
    id: user.id,
    email: user.email,
    fullName: user.full_name
  };
}

export async function logout(req) {
  return new Promise((resolve, reject) => {
    if (!req.session) return resolve();
    req.session.destroy((err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

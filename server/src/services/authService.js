import argon2 from 'argon2';
import { pool } from '../db/pool.js';
import { getOrCreateCsrfToken } from '../middleware/csrf.js';

const MAX_FAILED_ATTEMPTS = 5;

export async function login(req, email, password) {
  if (!email || !password) {
    const err = new Error('Email and password are required');
    err.status = 400;
    err.code = 'INVALID_INPUT';
    throw err;
  }

  const cleanEmail = email.toLowerCase().trim();
  const { rows } = await pool.query(
    'SELECT id, email, full_name, password_hash, failed_logins, locked_until FROM admin_users WHERE lower(email) = $1',
    [cleanEmail]
  );

  const user = rows[0];

  // If user not found, perform dummy hash verify to mitigate timing attacks, then throw generic 401
  if (!user) {
    await argon2.verify('$argon2id$v=19$m=65536,t=3,p=4$dummyhashtopreventtimingattack$dummy', password).catch(() => {});
    const err = new Error('Invalid email or password');
    err.status = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  // Check lockout
  if (user.locked_until && new Date(user.locked_until) > new Date()) {
    const err = new Error('Account is temporarily locked due to failed attempts. Please try again later.');
    err.status = 401;
    err.code = 'ACCOUNT_LOCKED';
    throw err;
  }

  // Verify argon2 password
  const passwordValid = await argon2.verify(user.password_hash, password);

  if (!passwordValid) {
    const nextFailed = user.failed_logins + 1;
    if (nextFailed >= MAX_FAILED_ATTEMPTS) {
      await pool.query(
        `UPDATE admin_users
         SET failed_logins = $1, locked_until = now() + interval '15 minutes'
         WHERE id = $2`,
        [nextFailed, user.id]
      );
    } else {
      await pool.query(
        'UPDATE admin_users SET failed_logins = $1 WHERE id = $2',
        [nextFailed, user.id]
      );
    }

    const err = new Error('Invalid email or password');
    err.status = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  // Reset failed logins on successful authentication
  await pool.query(
    'UPDATE admin_users SET failed_logins = 0, locked_until = NULL WHERE id = $1',
    [user.id]
  );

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

import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import argon2 from 'argon2';
import { pool } from '../src/db/pool.js';

export async function hashPassword(password) {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3
  });
}

export async function seedAdmin(email, fullName, password) {
  if (!email || !email.includes('@')) {
    throw new Error('Valid email required');
  }
  if (!fullName || fullName.trim().length < 2) {
    throw new Error('Full name required');
  }
  if (!password || password.length < 12 || password.length > 128) {
    throw new Error('Password must be between 12 and 128 characters');
  }

  const passwordHash = await hashPassword(password);
  const sql = `
    INSERT INTO admin_users (email, full_name, password_hash)
    VALUES ($1, $2, $3)
    ON CONFLICT (lower(email)) DO UPDATE
    SET full_name = EXCLUDED.full_name,
        password_hash = EXCLUDED.password_hash,
        failed_logins = 0,
        locked_until = NULL
    RETURNING id, email, full_name, created_at;
  `;
  const { rows } = await pool.query(sql, [email.toLowerCase().trim(), fullName.trim(), passwordHash]);
  return rows[0];
}

async function main() {
  const args = process.argv.slice(2);
  let email, fullName, password;

  if (args.length >= 3) {
    [email, fullName, password] = args;
  } else {
    const rl = readline.createInterface({ input, output });
    try {
      email = await rl.question('Admin Email: ');
      fullName = await rl.question('Admin Full Name: ');
      password = await rl.question('Admin Password (12-128 chars): ');
    } finally {
      rl.close();
    }
  }

  try {
    const user = await seedAdmin(email, fullName, password);
    console.log(`[seedAdmin] Admin user successfully created/updated: ID ${user.id} (${user.email})`);
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error(`[seedAdmin] Error: ${err.message}`);
    await pool.end();
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'))) {
  main();
}

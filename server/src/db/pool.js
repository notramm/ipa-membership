import pg from 'pg';
import { env } from '../config/env.js';

// Ensure DATE columns (type 1082) are parsed as 'YYYY-MM-DD' strings, not JS Dates
pg.types.setTypeParser(1082, (val) => val);

export const pool = new pg.Pool({
  host: env.PGHOST || '127.0.0.1',
  port: env.PGPORT || 5432,
  database: env.PGDATABASE,
  user: env.PGUSER,
  password: env.PGPASSWORD,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

export async function query(text, params) {
  return pool.query(text, params);
}

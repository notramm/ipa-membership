import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { pool } from '../db/pool.js';
import { env } from '../config/env.js';

const PgSession = connectPgSimple(session);

export const sessionMiddleware = session({
  store: new PgSession({
    pool,
    tableName: 'user_sessions',
    createTableIfMissing: false
  }),
  secret: env.SESSION_SECRET || 'insecure-dev-session-secret-change-me',
  resave: false,
  saveUninitialized: false,
  rolling: true, // Reset maxAge on every request (30 min idle timeout)
  cookie: {
    httpOnly: true,
    sameSite: 'strict',
    secure: env.NODE_ENV === 'production',
    maxAge: 30 * 60 * 1000 // 30 minutes idle timeout
  }
});

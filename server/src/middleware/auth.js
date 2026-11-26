import { pool } from '../db/pool.js';

const ABSOLUTE_SESSION_MAX_MS = 8 * 60 * 60 * 1000; // 8 hours absolute limit

export async function requireAuth(req, res, next) {
  if (!req.session?.adminId) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required'
      }
    });
  }

  // Enforce 8-hour absolute session ceiling
  if (req.session.createdAt && Date.now() - req.session.createdAt > ABSOLUTE_SESSION_MAX_MS) {
    req.session.destroy(() => {});
    return res.status(401).json({
      error: {
        code: 'SESSION_EXPIRED',
        message: 'Session exceeded maximum duration. Please log in again.'
      }
    });
  }

  // Check the admin still exists in DB on each request
  try {
    const { rows } = await pool.query(
      'SELECT id, email, full_name, locked_until FROM admin_users WHERE id = $1',
      [req.session.adminId]
    );

    if (rows.length === 0) {
      req.session.destroy(() => {});
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Admin account not found'
        }
      });
    }

    const admin = rows[0];
    if (admin.locked_until && new Date(admin.locked_until) > new Date()) {
      req.session.destroy(() => {});
      return res.status(401).json({
        error: {
          code: 'ACCOUNT_LOCKED',
          message: 'Account is temporarily locked. Try again later.'
        }
      });
    }

    req.admin = admin;
    next();
  } catch (err) {
    next(err);
  }
}

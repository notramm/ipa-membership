import { pool } from '../db/pool.js';

const ABSOLUTE_SESSION_MAX_MS = 8 * 60 * 60 * 1000; // 8 hours absolute limit

export async function requireAuth(req, res, next) {
  // 1. Enforce active session
  if (!req.session?.adminId) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required'
      }
    });
  }

  // 2. Enforce 8-hour absolute session ceiling
  if (req.session.createdAt && Date.now() - req.session.createdAt > ABSOLUTE_SESSION_MAX_MS) {
    req.session.destroy(() => {});
    return res.status(401).json({
      error: {
        code: 'SESSION_EXPIRED',
        message: 'Session exceeded maximum duration. Please log in again.'
      }
    });
  }

  const adminId = req.session.adminId;

  // 3. Check the admin still exists in DB on each request and is not locked
  try {
    const { rows } = await pool.query(
      'SELECT id, email, full_name, locked_until FROM admin_users WHERE id = $1',
      [adminId]
    );

    if (rows.length === 0) {
      if (req.session) req.session.destroy(() => {});
      return res.status(401).json({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Admin account not found'
        }
      });
    }

    const admin = rows[0];
    if (admin.locked_until && new Date(admin.locked_until) > new Date()) {
      if (req.session) req.session.destroy(() => {});
      return res.status(401).json({
        error: {
          code: 'ACCOUNT_LOCKED',
          message: 'Account is temporarily locked. Try again later.'
        }
      });
    }

    req.admin = {
      id: admin.id,
      email: admin.email,
      fullName: admin.full_name
    };
    next();
  } catch (err) {
    next(err);
  }
}

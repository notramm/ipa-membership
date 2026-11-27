import { login, logout } from '../services/authService.js';
import { getOrCreateCsrfToken } from '../middleware/csrf.js';

export function getCsrf(req, res) {
  const csrfToken = req.session ? getOrCreateCsrfToken(req) : null;
  return res.status(200).json({
    data: { csrfToken }
  });
}

export async function postLogin(req, res, next) {
  try {
    const { email, password } = req.body;
    const loginResult = await login(req, email, password);
    const csrfToken = req.session ? getOrCreateCsrfToken(req) : null;
    return res.status(200).json({
      data: {
        user: {
          id: loginResult.id,
          email: loginResult.email,
          fullName: loginResult.fullName
        },
        csrfToken
      }
    });
  } catch (err) {
    next(err);
  }
}

export async function postLogout(req, res, next) {
  try {
    await logout(req);
    res.clearCookie('ipa_session');
    res.clearCookie('connect.sid');
    return res.status(200).json({
      data: { success: true }
    });
  } catch (err) {
    next(err);
  }
}

export function getMe(req, res) {
  if (!req.admin) {
    return res.status(401).json({
      error: {
        code: 'UNAUTHORIZED',
        message: 'Not logged in'
      }
    });
  }
  const csrfToken = req.session ? getOrCreateCsrfToken(req) : null;
  const adminData = {
    id: req.admin.id,
    email: req.admin.email,
    fullName: req.admin.fullName
  };

  return res.status(200).json({
    data: {
      admin: adminData,
      user: adminData,
      csrfToken
    }
  });
}

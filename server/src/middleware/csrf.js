import crypto from 'node:crypto';

export function getOrCreateCsrfToken(req) {
  if (!req.session) {
    return null;
  }
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(32).toString('hex');
  }
  return req.session.csrfToken;
}

function safeTokenEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) {
    return false;
  }
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyCsrf(req, res, next) {
  // Safe HTTP methods do not require CSRF token
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  if (safeMethods.includes(req.method)) {
    return next();
  }

  const tokenFromHeader = req.header('x-csrf-token');
  const tokenFromBody = req.body?._csrf;
  const token = tokenFromHeader || tokenFromBody;

  const sessionToken = req.session?.csrfToken;

  if (!safeTokenEqual(token, sessionToken)) {
    return res.status(403).json({
      error: {
        code: 'CSRF_INVALID',
        message: 'Invalid or missing CSRF token'
      }
    });
  }

  next();
}

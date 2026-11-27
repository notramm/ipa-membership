import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { env } from './config/env.js';
import { pool } from './db/pool.js';
import { sessionMiddleware } from './middleware/session.js';
import { publicRouter } from './routes/public.routes.js';
import { authRouter } from './routes/auth.routes.js';
import { adminRouter } from './routes/admin.routes.js';

export const app = express();

if (env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Security headers with strict Content Security Policy
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        connectSrc: ["'self'"],
        frameAncestors: ["'none'"]
      }
    },
    crossOriginEmbedderPolicy: false
  })
);

// Restricted CORS
app.use(
  cors({
    origin: env.APP_ORIGIN,
    credentials: true
  })
);

// Constrain JSON request body to prevent memory abuse
app.use(express.json({ limit: '100kb' }));
app.use(sessionMiddleware);

// Rate limiters (bypassed in test environment)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many login attempts. Please try again later.'
    }
  },
  skip: () => env.NODE_ENV === 'test'
});

export const applicationSubmitLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Submission limit exceeded. Please try again later.'
    }
  },
  skip: () => env.NODE_ENV === 'test'
});

// Public health check route
const healthHandler = async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    return res.status(200).json({
      status: 'ok',
      db: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch {
    return res.status(503).json({
      status: 'degraded',
      db: 'disconnected'
    });
  }
};

app.get('/health', healthHandler);
app.get('/api/v1/health', healthHandler);

// Mount API routes with security rate limiters
app.use('/api/v1/auth/login', authLimiter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/applications', applicationSubmitLimiter);
app.use('/api/v1', publicRouter);

// Central error handler matching docs/API.md
app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  const response = {
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message || 'Internal Server Error'
    }
  };

  if (err.fields) {
    response.error.fields = err.fields;
  }

  return res.status(status).json(response);
});

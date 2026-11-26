import express from 'express';
import { pool } from './db/pool.js';
import { env } from './config/env.js';

export const app = express();

app.use(express.json());

// Public health check route
const healthHandler = async (_req, res) => {
  try {
    // Check DB connection
    await pool.query('SELECT 1');
    return res.status(200).json({
      status: 'ok',
      db: 'connected',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    return res.status(503).json({
      status: 'degraded',
      db: 'disconnected',
      error: env.NODE_ENV === 'production' ? 'Service Unavailable' : err.message
    });
  }
};

app.get('/health', healthHandler);
app.get('/api/v1/health', healthHandler);

// Central error handler
app.use((err, _req, res, _next) => {
  console.error('[Error Handler]', err);
  const status = err.status || 500;
  return res.status(status).json({
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message || 'Internal Server Error'
    }
  });
});

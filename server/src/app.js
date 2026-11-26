import express from 'express';
import { pool } from './db/pool.js';
import { publicRouter } from './routes/public.routes.js';

export const app = express();

app.use(express.json());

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

// Mount public API v1 routes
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

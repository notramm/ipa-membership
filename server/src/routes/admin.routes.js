import { Router } from 'express';
import {
  getApplications,
  getApplication,
  getApplicationFile,
  postPanReveal,
  deleteApp
} from '../controllers/adminController.js';
import { requireAuth } from '../middleware/auth.js';
import { verifyCsrf } from '../middleware/csrf.js';

export const adminRouter = Router();

// All admin routes require authentication
adminRouter.use(requireAuth);

adminRouter.get('/applications', getApplications);
adminRouter.get('/applications/:id', getApplication);
adminRouter.get('/applications/:id/files/:kind', getApplicationFile);

// Write routes require CSRF verification
adminRouter.post('/applications/:id/pan-reveal', verifyCsrf, postPanReveal);
adminRouter.delete('/applications/:id', verifyCsrf, deleteApp);

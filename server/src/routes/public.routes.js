import { Router } from 'express';
import { getConfig, postApplication } from '../controllers/publicController.js';
import { uploadFields } from '../middleware/upload.js';

export const publicRouter = Router();

publicRouter.get('/config', getConfig);
publicRouter.post('/applications', uploadFields, postApplication);

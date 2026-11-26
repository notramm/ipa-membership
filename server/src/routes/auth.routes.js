import { Router } from 'express';
import { getCsrf, postLogin, postLogout, getMe } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

export const authRouter = Router();

authRouter.get('/csrf', getCsrf);
authRouter.post('/login', postLogin);
authRouter.post('/logout', postLogout);
authRouter.get('/me', requireAuth, getMe);

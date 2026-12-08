import { Router } from 'express';
import { postLogin, postLogout, getMe } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { verifyCsrf } from '../middleware/csrf.js';

export const authRouter = Router();

authRouter.post('/login', postLogin);
authRouter.post('/logout', requireAuth, verifyCsrf, postLogout);
authRouter.get('/me', requireAuth, getMe);

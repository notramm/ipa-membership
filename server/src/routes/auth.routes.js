import { Router } from 'express';
import { getCsrf, postLogin, postLogout, getMe } from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { verifyCsrf } from '../middleware/csrf.js';

export const authRouter = Router();

authRouter.get('/csrf', getCsrf);
authRouter.post('/login', postLogin);
authRouter.post('/logout', requireAuth, verifyCsrf, postLogout);
authRouter.get('/me', requireAuth, getMe);

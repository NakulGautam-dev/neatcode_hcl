// server/src/routes/authRoutes.js
import { Router } from 'express';
import { AuthController } from '../controllers/authController.js';
import { validateBody } from '../middleware/validationMiddleware.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { registerSchema, loginSchema } from '../validators/authValidator.js';

const router = Router();

// POST /api/v1/auth/register - Register Citizen or Officer
router.post('/register', validateBody(registerSchema), AuthController.register);

// POST /api/v1/auth/login - Authenticate with email & password
router.post('/login', validateBody(loginSchema), AuthController.login);

// GET /api/v1/auth/me - Current user profile (Protected)
router.get('/me', requireAuth, AuthController.getMe);

// POST /api/v1/auth/logout - Logout (Protected)
router.post('/logout', requireAuth, AuthController.logout);

export default router;

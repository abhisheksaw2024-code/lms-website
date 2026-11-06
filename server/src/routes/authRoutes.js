import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { requireAuth, requireAdmin } from '../middlewares/authMiddleware.js';

export const authRouter = Router();

// Public auth endpoints
authRouter.post('/register', authController.register);
authRouter.post('/login', authController.login);
authRouter.post('/logout', authController.logout);

// Protected student session endpoint
authRouter.get('/me', requireAuth, authController.getMe);

// Role-based access verification endpoint (Admin only)
authRouter.get('/admin-check', requireAuth, requireAdmin, (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Admin authorization verified.',
    admin: req.user
  });
});


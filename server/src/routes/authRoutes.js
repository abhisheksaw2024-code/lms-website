import { Router } from 'express';
import { authController } from '../controllers/authController.js';
import { requireAuth, requireAdmin } from '../middlewares/authMiddleware.js';
import { loginLimiter, registerLimiter, passwordResetLimiter } from '../middlewares/rateLimiter.js';

export const authRouter = Router();

// Public auth endpoints with brute-force / DDoS rate limiting
authRouter.post('/register', registerLimiter, authController.register);
authRouter.post('/login', loginLimiter, authController.login);
authRouter.post('/logout', authController.logout);
authRouter.post('/forgot-password', passwordResetLimiter, authController.forgotPassword);
authRouter.get('/verify-reset-token', authController.verifyResetToken);
authRouter.post('/reset-password', passwordResetLimiter, authController.resetPassword);

// Email verification (public: token is the credential)
authRouter.get('/verify-email', authController.verifyEmail);

// Protected: must be logged in to resend (but NOT yet verified)
authRouter.post('/resend-verification', requireAuth, passwordResetLimiter, authController.resendVerification);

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

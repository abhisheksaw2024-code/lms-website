import { Router } from 'express';
import { paymentController } from '../controllers/paymentController.js';
import { requireAuth, requireVerified } from '../middlewares/authMiddleware.js';
import { paymentLimiter } from '../middlewares/rateLimiter.js';

export const paymentRouter = Router();

// Order creation & payment verification require authenticated AND email-verified student + rate limiting
paymentRouter.post('/create-order', requireAuth, requireVerified, paymentLimiter, paymentController.createOrder);
paymentRouter.post('/verify', requireAuth, requireVerified, paymentLimiter, paymentController.verifyPayment);

// Webhook endpoint (verified cryptographically via HMAC header x-razorpay-signature)
paymentRouter.post('/webhook', paymentController.handleWebhook);

import { Router } from 'express';
import { paymentController } from '../controllers/paymentController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';
import { paymentLimiter } from '../middlewares/rateLimiter.js';

export const paymentRouter = Router();

// Order creation & payment verification require authenticated student + rate limiting
paymentRouter.post('/create-order', requireAuth, paymentLimiter, paymentController.createOrder);
paymentRouter.post('/verify', requireAuth, paymentLimiter, paymentController.verifyPayment);

// Webhook endpoint (verified cryptographically via HMAC header x-razorpay-signature)
paymentRouter.post('/webhook', paymentController.handleWebhook);

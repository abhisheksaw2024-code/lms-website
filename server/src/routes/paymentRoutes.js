import { Router } from 'express';
import { paymentController } from '../controllers/paymentController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';

export const paymentRouter = Router();

// Order creation & payment verification require authenticated student
paymentRouter.post('/create-order', requireAuth, paymentController.createOrder);
paymentRouter.post('/verify', requireAuth, paymentController.verifyPayment);

// Webhook endpoint (verified cryptographically via HMAC header x-razorpay-signature)
paymentRouter.post('/webhook', paymentController.handleWebhook);


import { Router } from 'express';
import { digitalStoreController } from '../controllers/digitalStoreController.js';
import { requireAuth, optionalAuth } from '../middlewares/authMiddleware.js';

export const digitalStoreRouter = Router();

// Public routes
digitalStoreRouter.get('/', digitalStoreController.getAll);
digitalStoreRouter.get('/my-downloads', requireAuth, digitalStoreController.getMyDownloads);
digitalStoreRouter.get('/:slug', optionalAuth, digitalStoreController.getBySlug);

// Authenticated purchase & secure download routes
digitalStoreRouter.post('/create-order', requireAuth, digitalStoreController.createOrder);
digitalStoreRouter.post('/verify-payment', requireAuth, digitalStoreController.verifyPayment);
digitalStoreRouter.get('/download/:productId', requireAuth, digitalStoreController.getSecureDownload);

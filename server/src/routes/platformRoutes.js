import { Router } from 'express';
import { platformController } from '../controllers/platformController.js';
import { requireAuth } from '../middlewares/authMiddleware.js';

export const platformRouter = Router();

platformRouter.get('/search', platformController.search);
platformRouter.post('/newsletter/subscribe', platformController.subscribeNewsletter);

platformRouter.get('/wishlist', requireAuth, platformController.getWishlist);
platformRouter.post('/wishlist', requireAuth, platformController.addToWishlist);
platformRouter.delete('/wishlist/:id', requireAuth, platformController.removeFromWishlist);

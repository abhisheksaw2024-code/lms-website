import { Router } from 'express';
import { affiliateController } from '../controllers/affiliateController.js';

export const affiliateRouter = Router();

affiliateRouter.get('/', affiliateController.getAll);
affiliateRouter.get('/:slug', affiliateController.getBySlug);
affiliateRouter.post('/:id/click', affiliateController.trackClick);

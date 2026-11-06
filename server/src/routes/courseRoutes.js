import { Router } from 'express';
import { courseController } from '../controllers/courseController.js';
import { requireAuth, requireAdmin } from '../middlewares/authMiddleware.js';

export const courseRouter = Router();

// Public course endpoints
courseRouter.get('/', courseController.getAll);
courseRouter.get('/:slug', courseController.getBySlug);

// Admin course management endpoints
courseRouter.post('/', requireAuth, requireAdmin, courseController.create);

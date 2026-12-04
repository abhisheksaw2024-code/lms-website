import { Router } from 'express';
import { blogController } from '../controllers/blogController.js';

export const blogRouter = Router();

blogRouter.get('/', blogController.getAll);
blogRouter.get('/:slug', blogController.getBySlug);

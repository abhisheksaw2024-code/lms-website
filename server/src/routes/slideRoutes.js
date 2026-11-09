import { Router } from 'express';
import { slideController } from '../controllers/slideController.js';

export const slideRouter = Router();

// Public: Get all active slides in ascending order for homepage carousel
slideRouter.get('/', slideController.getActiveSlides);


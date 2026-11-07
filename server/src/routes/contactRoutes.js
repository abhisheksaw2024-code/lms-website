import { Router } from 'express';
import { contactController } from '../controllers/contactController.js';

export const contactRouter = Router();

// Public endpoint for submitting contact inquiries
contactRouter.post('/', contactController.submitContact);


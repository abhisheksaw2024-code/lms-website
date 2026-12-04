import { Router } from 'express';
import { resourceController } from '../controllers/resourceController.js';

export const resourceRouter = Router();

resourceRouter.get('/', resourceController.getAll);
resourceRouter.post('/:id/download', resourceController.download);

import { Router } from 'express';
import { adminController } from '../controllers/adminController.js';
import { videoController } from '../controllers/videoController.js';
import { requireAuth, requireAdmin } from '../middlewares/authMiddleware.js';

export const adminRouter = Router();

// Protect ALL admin routes with both Authentication and Admin Role Check
adminRouter.use(requireAuth, requireAdmin);

// Dashboard KPI metrics & recent activity
adminRouter.get('/dashboard', adminController.getDashboard);

// User management
adminRouter.get('/users', adminController.getUsers);
adminRouter.patch('/users/:id/status', adminController.toggleUserStatus);

// Purchase & revenue records
adminRouter.get('/purchases', adminController.getPurchases);

// Course curriculum management
adminRouter.patch('/courses/:id/publish', adminController.toggleCoursePublish);
adminRouter.post('/courses/:courseId/modules', adminController.addModule);
adminRouter.post('/modules/:moduleId/lessons', adminController.addLesson);

// Secure Video Direct Upload Authorization (Section 9 & 12)
adminRouter.post('/videos/upload-authorisation', videoController.getUploadAuthorization);

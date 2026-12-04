import { Router } from 'express';
import { adminController } from '../controllers/adminController.js';
import { adminCmsController } from '../controllers/adminCmsController.js';
import { videoController } from '../controllers/videoController.js';
import { slideController } from '../controllers/slideController.js';
import { uploadSlideImage } from '../middlewares/uploadMiddleware.js';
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

// Course management (Admin)
adminRouter.get('/courses', adminController.getAllCourses);
adminRouter.get('/courses/:id', adminController.getCourseById);
adminRouter.put('/courses/:id', adminController.updateCourse);
adminRouter.delete('/courses/:id', adminController.deleteCourse);
adminRouter.patch('/courses/:id/publish', adminController.toggleCoursePublish);

// Curriculum - Module management
adminRouter.post('/courses/:courseId/modules', adminController.addModule);
adminRouter.put('/modules/:id', adminController.updateModule);
adminRouter.delete('/modules/:id', adminController.deleteModule);
adminRouter.patch('/courses/:courseId/modules/reorder', adminController.reorderModules);

// Curriculum - Lesson management
adminRouter.post('/modules/:moduleId/lessons', adminController.addLesson);
adminRouter.put('/lessons/:id', adminController.updateLesson);
adminRouter.delete('/lessons/:id', adminController.deleteLesson);
adminRouter.patch('/modules/:moduleId/lessons/reorder', adminController.reorderLessons);

// Secure Video Direct Upload Authorization (Section 9 & 12)
adminRouter.post('/videos/upload-authorisation', videoController.getUploadAuthorization);

// Homepage Hero Slider management (Admin)
adminRouter.get('/slides', slideController.getAllSlides);
adminRouter.post('/slides', uploadSlideImage('image'), slideController.createSlide);
// IMPORTANT: /slides/reorder MUST be registered before /slides/:id routes
// otherwise Express matches "reorder" as the :id parameter
adminRouter.patch('/slides/reorder', slideController.reorderSlides);
adminRouter.put('/slides/:id', uploadSlideImage('image'), slideController.updateSlide);
adminRouter.patch('/slides/:id/status', slideController.toggleStatus);
adminRouter.delete('/slides/:id', slideController.deleteSlide);

// Digital Store CMS
adminRouter.get('/digital-products', adminCmsController.getDigitalProducts);
adminRouter.post('/digital-products', adminCmsController.createDigitalProduct);
adminRouter.put('/digital-products/:id', adminCmsController.updateDigitalProduct);
adminRouter.delete('/digital-products/:id', adminCmsController.deleteDigitalProduct);

// Affiliate Hub CMS
adminRouter.get('/affiliate-products', adminCmsController.getAffiliateProducts);
adminRouter.post('/affiliate-products', adminCmsController.createAffiliateProduct);
adminRouter.put('/affiliate-products/:id', adminCmsController.updateAffiliateProduct);
adminRouter.delete('/affiliate-products/:id', adminCmsController.deleteAffiliateProduct);

// Blog CMS
adminRouter.get('/blog-posts', adminCmsController.getBlogPosts);
adminRouter.post('/blog-posts', adminCmsController.createBlogPost);
adminRouter.put('/blog-posts/:id', adminCmsController.updateBlogPost);
adminRouter.delete('/blog-posts/:id', adminCmsController.deleteBlogPost);

// Free Resources CMS
adminRouter.get('/resources', adminCmsController.getResources);
adminRouter.post('/resources', adminCmsController.createResource);
adminRouter.put('/resources/:id', adminCmsController.updateResource);
adminRouter.delete('/resources/:id', adminCmsController.deleteResource);

// Newsletter Subscribers
adminRouter.get('/newsletter-subscribers', adminCmsController.getNewsletterSubscribers);


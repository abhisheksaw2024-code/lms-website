import { Router } from 'express';
import { studentController } from '../controllers/studentController.js';
import { videoController } from '../controllers/videoController.js';
import { requireAuth, requireVerified } from '../middlewares/authMiddleware.js';
import { verifyToken } from '../utils/auth.js';
import { userService } from '../services/userService.js';

export const studentRouter = Router();

// Middleware: Optional Authentication (allows visitors to view free preview lessons)
const optionalAuth = async (req, res, next) => {
  try {
    let token = req.cookies?.token;
    if (!token && req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (token) {
      const decoded = verifyToken(token);
      if (decoded && decoded.id) {
        const user = await userService.findById(decoded.id);
        if (user && user.accountStatus !== 'SUSPENDED') {
          req.user = user;
        }
      }
    }
  } catch (err) {
    // Guest visitor
  }
  next();
};

// Public/Preview playback endpoint
studentRouter.get('/lessons/:lessonId/playback', optionalAuth, videoController.getPlaybackAuthorization);

// Authenticated Student Protected Endpoints
studentRouter.get('/profile', requireAuth, requireVerified, studentController.getProfile);
studentRouter.put('/profile', requireAuth, requireVerified, studentController.updateProfile);
studentRouter.get('/my-courses', requireAuth, requireVerified, studentController.getMyCourses);
studentRouter.get('/courses/:courseId', requireAuth, requireVerified, studentController.getCourseLearningData);
studentRouter.post('/lessons/:lessonId/progress', requireAuth, requireVerified, studentController.toggleLessonProgress);

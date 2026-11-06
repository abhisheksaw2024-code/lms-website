import { Router } from 'express';
import { videoController } from '../controllers/videoController.js';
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

// Signed video playback authorization
studentRouter.get('/lessons/:lessonId/playback', optionalAuth, videoController.getPlaybackAuthorization);

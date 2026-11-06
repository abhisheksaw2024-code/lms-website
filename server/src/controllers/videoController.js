import { videoService } from '../services/videoService.js';

export const videoController = {
  /**
   * Admin: Authorize a direct video upload
   * POST /api/admin/videos/upload-authorisation
   */
  async getUploadAuthorization(req, res, next) {
    try {
      const { title, moduleId } = req.body;
      const authorization = await videoService.createUploadAuthorization({ title, moduleId });

      res.status(200).json({
        success: true,
        authorization
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Student/Visitor: Request signed playback for a lesson
   * GET /api/student/lessons/:lessonId/playback
   */
  async getPlaybackAuthorization(req, res, next) {
    try {
      const { lessonId } = req.params;
      const userId = req.user?.id;
      const userRole = req.user?.role || 'STUDENT';

      const playback = await videoService.generatePlaybackAuthorization({
        lessonId,
        userId,
        userRole
      });

      res.status(200).json({
        success: true,
        playback
      });
    } catch (error) {
      next(error);
    }
  }
};


import { studentService } from '../services/studentService.js';

export const studentController = {
  /**
   * Get student's enrolled courses with progress
   * GET /api/student/my-courses
   */
  async getMyCourses(req, res, next) {
    try {
      const courses = await studentService.getMyCourses(req.user.id);
      res.status(200).json({
        success: true,
        count: courses.length,
        courses
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get learning room data (curriculum + progress) for a course
   * GET /api/student/courses/:courseId
   */
  async getCourseLearningData(req, res, next) {
    try {
      const { courseId } = req.params;
      const data = await studentService.getCourseLearningData(req.user.id, courseId, req.user.role);

      res.status(200).json({
        success: true,
        ...data
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Toggle or update lesson completion status
   * POST /api/student/lessons/:lessonId/progress
   */
  async toggleLessonProgress(req, res, next) {
    try {
      const { lessonId } = req.params;
      const { completed } = req.body;

      const progress = await studentService.toggleLessonProgress(req.user.id, lessonId, completed);

      res.status(200).json({
        success: true,
        message: 'Lesson progress updated.',
        progress
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Get student profile
   * GET /api/student/profile
   */
  async getProfile(req, res) {
    res.status(200).json({
      success: true,
      user: req.user
    });
  },

  /**
   * Update student profile name
   * PUT /api/student/profile
   */
  async updateProfile(req, res, next) {
    try {
      const { name } = req.body;
      const user = await studentService.updateProfile(req.user.id, { name });

      res.status(200).json({
        success: true,
        message: 'Profile updated successfully.',
        user
      });
    } catch (error) {
      next(error);
    }
  }
};


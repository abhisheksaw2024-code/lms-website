import { adminService } from '../services/adminService.js';

export const adminController = {
  async getDashboard(req, res, next) {
    try {
      const stats = await adminService.getDashboardStats();
      res.status(200).json({
        success: true,
        stats
      });
    } catch (error) {
      next(error);
    }
  },

  async getUsers(req, res, next) {
    try {
      const { search } = req.query;
      const users = await adminService.getUsers({ search });
      res.status(200).json({
        success: true,
        count: users.length,
        users
      });
    } catch (error) {
      next(error);
    }
  },

  async toggleUserStatus(req, res, next) {
    try {
      const { id } = req.params;
      const user = await adminService.toggleUserStatus(id);
      res.status(200).json({
        success: true,
        message: `User account status updated to ${user.accountStatus}.`,
        user
      });
    } catch (error) {
      next(error);
    }
  },

  async getPurchases(req, res, next) {
    try {
      const { search } = req.query;
      const purchases = await adminService.getPurchases({ search });
      res.status(200).json({
        success: true,
        count: purchases.length,
        purchases
      });
    } catch (error) {
      next(error);
    }
  },

  async toggleCoursePublish(req, res, next) {
    try {
      const { id } = req.params;
      const course = await adminService.toggleCoursePublish(id);
      res.status(200).json({
        success: true,
        message: `Course status changed to ${course.status}.`,
        course
      });
    } catch (error) {
      next(error);
    }
  },

  async addModule(req, res, next) {
    try {
      const { courseId } = req.params;
      const { title, description, order } = req.body;

      if (!title) {
        return res.status(400).json({
          success: false,
          error: { message: 'Module title is required.' }
        });
      }

      const module = await adminService.addModule(courseId, { title, description, order });
      res.status(201).json({
        success: true,
        message: 'Module added successfully.',
        module
      });
    } catch (error) {
      next(error);
    }
  },

  async addLesson(req, res, next) {
    try {
      const { moduleId } = req.params;
      const { title, description, duration, isPreview, videoId, videoProvider, order } = req.body;

      if (!title) {
        return res.status(400).json({
          success: false,
          error: { message: 'Lesson title is required.' }
        });
      }

      const lesson = await adminService.addLesson(moduleId, {
        title,
        description,
        duration,
        isPreview,
        videoId,
        videoProvider,
        order
      });

      res.status(201).json({
        success: true,
        message: 'Lesson added successfully.',
        lesson
      });
    } catch (error) {
      next(error);
    }
  }
};


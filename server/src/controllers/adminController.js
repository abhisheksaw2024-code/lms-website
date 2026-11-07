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

  async getAllCourses(req, res, next) {
    try {
      const courses = await adminService.getAllCourses();
      res.status(200).json({
        success: true,
        count: courses.length,
        courses
      });
    } catch (error) {
      next(error);
    }
  },

  async getCourseById(req, res, next) {
    try {
      const { id } = req.params;
      const course = await adminService.getCourseById(id);
      res.status(200).json({
        success: true,
        course
      });
    } catch (error) {
      next(error);
    }
  },

  async updateCourse(req, res, next) {
    try {
      const { id } = req.params;
      const course = await adminService.updateCourse(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Course updated successfully.',
        course
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteCourse(req, res, next) {
    try {
      const { id } = req.params;
      const result = await adminService.deleteOrArchiveCourse(id);
      res.status(200).json({
        success: true,
        action: result.action,
        message: result.message,
        course: result.course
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

  async updateModule(req, res, next) {
    try {
      const { id } = req.params;
      const module = await adminService.updateModule(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Module updated successfully.',
        module
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteModule(req, res, next) {
    try {
      const { id } = req.params;
      await adminService.deleteModule(id);
      res.status(200).json({
        success: true,
        message: 'Module deleted successfully.'
      });
    } catch (error) {
      next(error);
    }
  },

  async reorderModules(req, res, next) {
    try {
      const { courseId } = req.params;
      const { moduleIds } = req.body;

      if (!Array.isArray(moduleIds)) {
        return res.status(400).json({
          success: false,
          error: { message: 'moduleIds array is required.' }
        });
      }

      const result = await adminService.reorderModules(courseId, moduleIds);
      res.status(200).json({
        success: true,
        message: 'Modules reordered successfully.',
        result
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
  },

  async updateLesson(req, res, next) {
    try {
      const { id } = req.params;
      const lesson = await adminService.updateLesson(id, req.body);
      res.status(200).json({
        success: true,
        message: 'Lesson updated successfully.',
        lesson
      });
    } catch (error) {
      next(error);
    }
  },

  async deleteLesson(req, res, next) {
    try {
      const { id } = req.params;
      await adminService.deleteLesson(id);
      res.status(200).json({
        success: true,
        message: 'Lesson deleted successfully.'
      });
    } catch (error) {
      next(error);
    }
  },

  async reorderLessons(req, res, next) {
    try {
      const { moduleId } = req.params;
      const { lessonIds } = req.body;

      if (!Array.isArray(lessonIds)) {
        return res.status(400).json({
          success: false,
          error: { message: 'lessonIds array is required.' }
        });
      }

      const result = await adminService.reorderLessons(moduleId, lessonIds);
      res.status(200).json({
        success: true,
        message: 'Lessons reordered successfully.',
        result
      });
    } catch (error) {
      next(error);
    }
  }
};


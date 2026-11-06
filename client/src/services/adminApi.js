import { api } from './api';

export const adminApi = {
  /**
   * Fetch admin KPI dashboard metrics
   */
  async getDashboard() {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  /**
   * Get all registered users
   */
  async getUsers(params = {}) {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  /**
   * Toggle student account status between ACTIVE and SUSPENDED
   */
  async toggleUserStatus(userId) {
    const response = await api.patch(`/admin/users/${userId}/status`);
    return response.data;
  },

  /**
   * Get verified purchase logs and transaction history
   */
  async getPurchases(params = {}) {
    const response = await api.get('/admin/purchases', { params });
    return response.data;
  },

  /**
   * Toggle course publish status (DRAFT vs PUBLISHED)
   */
  async toggleCoursePublish(courseId) {
    const response = await api.patch(`/admin/courses/${courseId}/publish`);
    return response.data;
  },

  /**
   * Create a new course
   */
  async createCourse(data) {
    const response = await api.post('/courses', data);
    return response.data;
  },

  /**
   * Add a curriculum module to a course
   */
  async addModule(courseId, data) {
    const response = await api.post(`/admin/courses/${courseId}/modules`, data);
    return response.data;
  },

  /**
   * Add a lesson to a module
   */
  async addLesson(moduleId, data) {
    const response = await api.post(`/admin/modules/${moduleId}/lessons`, data);
    return response.data;
  }
};


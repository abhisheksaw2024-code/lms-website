import { api } from './api';

export const courseApi = {
  /**
   * Fetch all published courses with optional filters
   */
  async getCourses(params = {}) {
    const response = await api.get('/courses', { params });
    return response.data;
  },

  /**
   * Fetch full course details by slug including modules and lessons
   */
  async getCourseBySlug(slug) {
    const response = await api.get(`/courses/${slug}`);
    return response.data;
  }
};


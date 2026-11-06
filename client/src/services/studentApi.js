import { api } from './api';

export const studentApi = {
  /**
   * Get all courses purchased by the student with calculated progress
   */
  async getMyCourses() {
    const response = await api.get('/student/my-courses');
    return response.data;
  },

  /**
   * Get course learning room data (curriculum + completed lesson IDs)
   */
  async getCourseLearningData(courseId) {
    const response = await api.get(`/student/courses/${courseId}`);
    return response.data;
  },

  /**
   * Mark a lesson as completed or in-progress
   */
  async toggleLessonProgress(lessonId, completed) {
    const response = await api.post(`/student/lessons/${lessonId}/progress`, { completed });
    return response.data;
  },

  /**
   * Get student profile
   */
  async getProfile() {
    const response = await api.get('/student/profile');
    return response.data;
  },

  /**
   * Update student profile name
   */
  async updateProfile(data) {
    const response = await api.put('/student/profile', data);
    return response.data;
  }
};


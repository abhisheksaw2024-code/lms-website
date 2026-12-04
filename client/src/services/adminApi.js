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
   * Get all courses for Admin (DRAFT, PUBLISHED, ARCHIVED)
   */
  async getAllCourses() {
    const response = await api.get('/admin/courses');
    return response.data;
  },

  /**
   * Get single course with full curriculum by ID
   */
  async getCourseById(courseId) {
    const response = await api.get(`/admin/courses/${courseId}`);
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
   * Update course details
   */
  async updateCourse(courseId, data) {
    const response = await api.put(`/admin/courses/${courseId}`, data);
    return response.data;
  },

  /**
   * Delete or archive a course
   */
  async deleteCourse(courseId) {
    const response = await api.delete(`/admin/courses/${courseId}`);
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
   * Add a curriculum module to a course
   */
  async addModule(courseId, data) {
    const response = await api.post(`/admin/courses/${courseId}/modules`, data);
    return response.data;
  },

  /**
   * Update an existing module
   */
  async updateModule(moduleId, data) {
    const response = await api.put(`/admin/modules/${moduleId}`, data);
    return response.data;
  },

  /**
   * Delete an existing module
   */
  async deleteModule(moduleId) {
    const response = await api.delete(`/admin/modules/${moduleId}`);
    return response.data;
  },

  /**
   * Reorder modules in a course
   */
  async reorderModules(courseId, moduleIds) {
    const response = await api.patch(`/admin/courses/${courseId}/modules/reorder`, { moduleIds });
    return response.data;
  },

  /**
   * Add a lesson to a module
   */
  async addLesson(moduleId, data) {
    const response = await api.post(`/admin/modules/${moduleId}/lessons`, data);
    return response.data;
  },

  /**
   * Update an existing lesson
   */
  async updateLesson(lessonId, data) {
    const response = await api.put(`/admin/lessons/${lessonId}`, data);
    return response.data;
  },

  /**
   * Delete an existing lesson
   */
  async deleteLesson(lessonId) {
    const response = await api.delete(`/admin/lessons/${lessonId}`);
    return response.data;
  },

  /**
   * Reorder lessons in a module
   */
  async reorderLessons(moduleId, lessonIds) {
    const response = await api.patch(`/admin/modules/${moduleId}/lessons/reorder`, { lessonIds });
    return response.data;
  },

  /**
   * ── HERO SLIDER (HOMEPAGE CAROUSEL) ─────────────────────────────
   */

  /**
   * Fetch all hero slides (active and inactive) for admin management
   */
  async getSlides() {
    const response = await api.get('/admin/slides');
    return response.data;
  },

  /**
   * Create a new hero slide (supports FormData for image upload or JSON)
   */
  async createSlide(data) {
    const isFormData = data instanceof FormData;
    const response = await api.post('/admin/slides', data, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined
    });
    return response.data;
  },

  /**
   * Update an existing hero slide (supports FormData for replacement or JSON)
   */
  async updateSlide(slideId, data) {
    const isFormData = data instanceof FormData;
    const response = await api.put(`/admin/slides/${slideId}`, data, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : undefined
    });
    return response.data;
  },

  /**
   * Toggle a slide's active / inactive visibility status
   */
  async toggleSlideStatus(slideId) {
    const response = await api.patch(`/admin/slides/${slideId}/status`);
    return response.data;
  },

  /**
   * Reorder slides by ordered array of slide IDs
   */
  async reorderSlides(slideIds) {
    const response = await api.patch('/admin/slides/reorder', { slideIds });
    return response.data;
  },

  /**
   * Delete a hero slide and remove its Cloudinary image
   */
  async deleteSlide(slideId) {
    const response = await api.delete(`/admin/slides/${slideId}`);
    return response.data;
  },

  // ── DIGITAL STORE CMS ──
  getDigitalProducts: () => api.get('/admin/digital-products').then(r => r.data),
  createDigitalProduct: (data) => api.post('/admin/digital-products', data).then(r => r.data),
  updateDigitalProduct: (id, data) => api.put(`/admin/digital-products/${id}`, data).then(r => r.data),
  deleteDigitalProduct: (id) => api.delete(`/admin/digital-products/${id}`).then(r => r.data),

  // ── AFFILIATE HUB CMS ──
  getAffiliateProducts: () => api.get('/admin/affiliate-products').then(r => r.data),
  createAffiliateProduct: (data) => api.post('/admin/affiliate-products', data).then(r => r.data),
  updateAffiliateProduct: (id, data) => api.put(`/admin/affiliate-products/${id}`, data).then(r => r.data),
  deleteAffiliateProduct: (id) => api.delete(`/admin/affiliate-products/${id}`).then(r => r.data),

  // ── BLOG CMS ──
  getBlogPosts: () => api.get('/admin/blog-posts').then(r => r.data),
  createBlogPost: (data) => api.post('/admin/blog-posts', data).then(r => r.data),
  updateBlogPost: (id, data) => api.put(`/admin/blog-posts/${id}`, data).then(r => r.data),
  deleteBlogPost: (id) => api.delete(`/admin/blog-posts/${id}`).then(r => r.data),

  // ── FREE RESOURCES CMS ──
  getResources: () => api.get('/admin/resources').then(r => r.data),
  createResource: (data) => api.post('/admin/resources', data).then(r => r.data),
  updateResource: (id, data) => api.put(`/admin/resources/${id}`, data).then(r => r.data),
  deleteResource: (id) => api.delete(`/admin/resources/${id}`).then(r => r.data),

  // ── NEWSLETTER SUBSCRIBERS ──
  getNewsletterSubscribers: () => api.get('/admin/newsletter-subscribers').then(r => r.data),
};

import { api, cachedGet } from './api';

export const courseApi = {
  /**
   * Fetch all published courses with optional filters (deduplicated & short-TTL cached)
   */
  async getCourses(params = {}) {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'All')
    );
    const cacheKey = `courses:${JSON.stringify(cleanParams)}`;
    return cachedGet(cacheKey, async () => {
      const response = await api.get('/courses', { params });
      return response.data;
    }, 60000);
  },

  /**
   * Fetch full course details by slug including modules and lessons
   */
  async getCourseBySlug(slug) {
    return cachedGet(`course:${slug}`, async () => {
      const response = await api.get(`/courses/${slug}`);
      return response.data;
    }, 60000);
  }
};


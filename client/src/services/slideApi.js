import { api, cachedGet } from './api';

export const slideApi = {
  /**
   * Fetch active hero slides for public homepage carousel
   * GET /api/slides
   */
  async getActiveSlides() {
    return cachedGet('slides:active', async () => {
      const response = await api.get('/slides');
      return response.data;
    }, 60000);
  }
};


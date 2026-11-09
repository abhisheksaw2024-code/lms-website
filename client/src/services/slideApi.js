import { api } from './api';

export const slideApi = {
  /**
   * Fetch active hero slides for public homepage carousel
   * GET /api/slides
   */
  async getActiveSlides() {
    const response = await api.get('/slides');
    return response.data;
  }
};


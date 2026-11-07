import { api } from './api';

export const videoApi = {
  /**
   * Request playback authorization for a lesson
   * Validates course entitlement and returns authorized Vimeo video player configuration
   */
  async getPlaybackAuthorization(lessonId) {
    const response = await api.get(`/student/lessons/${lessonId}/playback`);
    return response.data;
  },

  /**
   * Admin: Obtain guidance for Vimeo video hosting
   */
  async getUploadAuthorization(data) {
    const response = await api.post('/admin/videos/upload-authorisation', data);
    return response.data;
  }
};


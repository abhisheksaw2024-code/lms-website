import { api } from './api';

export const videoApi = {
  /**
   * Request signed playback authorization for a lesson
   * Validates course entitlement and returns short-lived streaming URL
   */
  async getPlaybackAuthorization(lessonId) {
    const response = await api.get(`/student/lessons/${lessonId}/playback`);
    return response.data;
  },

  /**
   * Admin: Obtain direct-upload authorization for MP4 video
   */
  async getUploadAuthorization(data) {
    const response = await api.post('/admin/videos/upload-authorisation', data);
    return response.data;
  }
};


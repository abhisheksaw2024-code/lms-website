import { api } from './api';

export const contactApi = {
  /**
   * Submit a contact inquiry
   *
   * @param {object} data
   * @param {string} data.name - Inquirer's full name
   * @param {string} data.email - Inquirer's email address
   * @param {string} data.subject - Inquirer's subject
   * @param {string} data.message - Detailed inquiry message
   * @param {string} [data.website] - Invisible honeypot field for bot spam prevention
   * @returns {Promise<{ success: boolean, message: string, simulated?: boolean }>}
   */
  async submitContact(data) {
    const response = await api.post('/contact', data);
    return response.data;
  }
};


import { api } from './api';

export const digitalStoreApi = {
  getProducts: (params = {}) => api.get('/digital-store', { params }).then(r => r.data),
  getProductBySlug: (slug) => api.get(`/digital-store/${slug}`).then(r => r.data),
  createOrder: (productId) => api.post('/digital-store/create-order', { productId }).then(r => r.data),
  verifyPayment: (payload) => api.post('/digital-store/verify-payment', payload).then(r => r.data),
  getMyDownloads: () => api.get('/digital-store/my-downloads').then(r => r.data),
  getSecureDownload: (productId) => api.get(`/digital-store/download/${productId}`).then(r => r.data),
};

export const affiliateApi = {
  getProducts: (params = {}) => api.get('/affiliate', { params }).then(r => r.data),
  getProductBySlug: (slug) => api.get(`/affiliate/${slug}`).then(r => r.data),
  trackClick: (id) => api.post(`/affiliate/${id}/click`).then(r => r.data),
};

export const blogApi = {
  getPosts: (params = {}) => api.get('/blog', { params }).then(r => r.data),
  getPostBySlug: (slug) => api.get(`/blog/${slug}`).then(r => r.data),
};

export const resourceApi = {
  getResources: (params = {}) => api.get('/resources', { params }).then(r => r.data),
  recordDownload: (id) => api.post(`/resources/${id}/download`).then(r => r.data),
};

export const platformApi = {
  globalSearch: (q) => api.get('/platform/search', { params: { q } }).then(r => r.data),
  subscribeNewsletter: (email) => api.post('/platform/newsletter/subscribe', { email }).then(r => r.data),
  getWishlist: () => api.get('/platform/wishlist').then(r => r.data),
  addToWishlist: (item) => api.post('/platform/wishlist', item).then(r => r.data),
  removeFromWishlist: (id) => api.delete(`/platform/wishlist/${id}`).then(r => r.data),
};

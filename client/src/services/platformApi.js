import { api, cachedGet } from './api';

export const digitalStoreApi = {
  getProducts: (params = {}) => cachedGet(
    `digital-store:${JSON.stringify(params)}`,
    () => api.get('/digital-store', { params }).then(r => r.data),
    60000
  ),
  getProductBySlug: (slug) => cachedGet(
    `digital-store:slug:${slug}`,
    () => api.get(`/digital-store/${slug}`).then(r => r.data),
    60000
  ),
  createOrder: (productId) => api.post('/digital-store/create-order', { productId }).then(r => r.data),
  verifyPayment: (payload) => api.post('/digital-store/verify-payment', payload).then(r => r.data),
  getMyDownloads: () => api.get('/digital-store/my-downloads').then(r => r.data),
  getSecureDownload: (productId) => api.get(`/digital-store/download/${productId}`).then(r => r.data),
};

export const affiliateApi = {
  getProducts: (params = {}) => cachedGet(
    `affiliate:${JSON.stringify(params)}`,
    () => api.get('/affiliate', { params }).then(r => r.data),
    60000
  ),
  getProductBySlug: (slug) => cachedGet(
    `affiliate:slug:${slug}`,
    () => api.get(`/affiliate/${slug}`).then(r => r.data),
    60000
  ),
  trackClick: (id) => api.post(`/affiliate/${id}/click`).then(r => r.data),
};

export const blogApi = {
  getPosts: (params = {}) => cachedGet(
    `blog:${JSON.stringify(params)}`,
    () => api.get('/blog', { params }).then(r => r.data),
    60000
  ),
  getPostBySlug: (slug) => cachedGet(
    `blog:slug:${slug}`,
    () => api.get(`/blog/${slug}`).then(r => r.data),
    60000
  ),
};

export const resourceApi = {
  getResources: (params = {}) => cachedGet(
    `resources:${JSON.stringify(params)}`,
    () => api.get('/resources', { params }).then(r => r.data),
    60000
  ),
  recordDownload: (id) => api.post(`/resources/${id}/download`).then(r => r.data),
};

export const platformApi = {
  globalSearch: (q) => api.get('/platform/search', { params: { q } }).then(r => r.data),
  subscribeNewsletter: (email) => api.post('/platform/newsletter/subscribe', { email }).then(r => r.data),
  getWishlist: () => api.get('/platform/wishlist').then(r => r.data),
  addToWishlist: (item) => api.post('/platform/wishlist', item).then(r => r.data),
  removeFromWishlist: (id) => api.delete(`/platform/wishlist/${id}`).then(r => r.data),
};

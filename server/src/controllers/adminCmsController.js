import { digitalStoreService } from '../services/digitalStoreService.js';
import { affiliateService } from '../services/affiliateService.js';
import { blogService } from '../services/blogService.js';
import { resourceService } from '../services/resourceService.js';
import { platformService } from '../services/platformService.js';

const validateRequired = (body, fields) => {
  const missing = fields.filter((f) => body[f] === undefined || body[f] === null || String(body[f]).trim() === '');
  if (missing.length > 0) {
    throw Object.assign(new Error(`Missing required field(s): ${missing.join(', ')}`), { statusCode: 400 });
  }
};

const notFound = (name) => Object.assign(new Error(`${name} not found.`), { statusCode: 404 });

export const adminCmsController = {
  // Digital Products
  async getDigitalProducts(req, res, next) {
    try {
      const products = await digitalStoreService.getAllAdmin();
      res.json({ success: true, products });
    } catch (e) { next(e); }
  },
  async createDigitalProduct(req, res, next) {
    try {
      validateRequired(req.body, ['title', 'description', 'category']);
      if (req.body.price === undefined || req.body.price === '' || Number.isNaN(Number(req.body.price)) || Number(req.body.price) < 0) {
        throw Object.assign(new Error('Price must be a valid non-negative number.'), { statusCode: 400 });
      }
      const product = await digitalStoreService.create(req.body);
      res.status(201).json({ success: true, product });
    } catch (e) { next(e); }
  },
  async updateDigitalProduct(req, res, next) {
    try {
      if (req.body.price !== undefined && (Number.isNaN(Number(req.body.price)) || Number(req.body.price) < 0)) {
        throw Object.assign(new Error('Price must be a valid non-negative number.'), { statusCode: 400 });
      }
      const product = await digitalStoreService.update(req.params.id, req.body);
      if (!product) throw notFound('Digital product');
      res.json({ success: true, product });
    } catch (e) { next(e); }
  },
  async deleteDigitalProduct(req, res, next) {
    try {
      await digitalStoreService.remove(req.params.id);
      res.json({ success: true, message: 'Digital product deleted.' });
    } catch (e) { next(e); }
  },

  // Affiliate Products
  async getAffiliateProducts(req, res, next) {
    try {
      const products = await affiliateService.getAllAdmin();
      res.json({ success: true, products });
    } catch (e) { next(e); }
  },
  async createAffiliateProduct(req, res, next) {
    try {
      validateRequired(req.body, ['name', 'category', 'description', 'affiliateUrl']);
      const product = await affiliateService.create(req.body);
      res.status(201).json({ success: true, product });
    } catch (e) { next(e); }
  },
  async updateAffiliateProduct(req, res, next) {
    try {
      const product = await affiliateService.update(req.params.id, req.body);
      if (!product) throw notFound('Affiliate product');
      res.json({ success: true, product });
    } catch (e) { next(e); }
  },
  async deleteAffiliateProduct(req, res, next) {
    try {
      await affiliateService.remove(req.params.id);
      res.json({ success: true, message: 'Affiliate product deleted.' });
    } catch (e) { next(e); }
  },

  // Blog Posts
  async getBlogPosts(req, res, next) {
    try {
      const posts = await blogService.getAllAdmin();
      res.json({ success: true, posts });
    } catch (e) { next(e); }
  },
  async createBlogPost(req, res, next) {
    try {
      validateRequired(req.body, ['title', 'category', 'excerpt', 'content']);
      const post = await blogService.create(req.body);
      res.status(201).json({ success: true, post });
    } catch (e) { next(e); }
  },
  async updateBlogPost(req, res, next) {
    try {
      const post = await blogService.update(req.params.id, req.body);
      if (!post) throw notFound('Blog post');
      res.json({ success: true, post });
    } catch (e) { next(e); }
  },
  async deleteBlogPost(req, res, next) {
    try {
      await blogService.remove(req.params.id);
      res.json({ success: true, message: 'Blog post deleted.' });
    } catch (e) { next(e); }
  },

  // Free Resources
  async getResources(req, res, next) {
    try {
      const resources = await resourceService.getAllAdmin();
      res.json({ success: true, resources });
    } catch (e) { next(e); }
  },
  async createResource(req, res, next) {
    try {
      validateRequired(req.body, ['title', 'category', 'description', 'downloadUrl']);
      const resource = await resourceService.create(req.body);
      res.status(201).json({ success: true, resource });
    } catch (e) { next(e); }
  },
  async updateResource(req, res, next) {
    try {
      const resource = await resourceService.update(req.params.id, req.body);
      if (!resource) throw notFound('Resource');
      res.json({ success: true, resource });
    } catch (e) { next(e); }
  },
  async deleteResource(req, res, next) {
    try {
      await resourceService.remove(req.params.id);
      res.json({ success: true, message: 'Resource deleted.' });
    } catch (e) { next(e); }
  },

  // Newsletter Subscribers
  async getNewsletterSubscribers(req, res, next) {
    try {
      const subscribers = await platformService.getNewsletterSubscribers();
      res.json({ success: true, subscribers });
    } catch (e) { next(e); }
  }
};

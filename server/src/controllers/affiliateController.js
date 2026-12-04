import { affiliateService } from '../services/affiliateService.js';

export const affiliateController = {
  async getAll(req, res, next) {
    try {
      const { category, search } = req.query;
      const products = await affiliateService.getPublished({ category, search });
      res.json({ success: true, count: products.length, products });
    } catch (error) {
      next(error);
    }
  },

  async getBySlug(req, res, next) {
    try {
      const product = await affiliateService.getBySlug(req.params.slug);
      if (!product) {
        return res.status(404).json({ success: false, error: { message: 'Affiliate product not found.' } });
      }
      res.json({ success: true, product });
    } catch (error) {
      next(error);
    }
  },

  async trackClick(req, res, next) {
    try {
      const affiliateUrl = await affiliateService.trackClick(req.params.id, {
        ipAddress: req.ip,
        userAgent: req.get('user-agent') || null
      });
      if (!affiliateUrl) {
        return res.status(404).json({ success: false, error: { message: 'Affiliate product not found.' } });
      }
      res.json({ success: true, affiliateUrl });
    } catch (error) {
      next(error);
    }
  }
};

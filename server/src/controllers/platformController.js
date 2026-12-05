import { platformService } from '../services/platformService.js';

export const platformController = {
  async search(req, res, next) {
    try {
      const q = req.query.q || '';
      const results = await platformService.globalSearch(q);
      res.json({ success: true, query: q, results });
    } catch (error) {
      next(error);
    }
  },

  async subscribeNewsletter(req, res, next) {
    try {
      const { subscriber, alreadySubscribed } = await platformService.subscribeNewsletter(req.body?.email);
      if (alreadySubscribed) {
        return res.status(200).json({
          success: true,
          alreadySubscribed: true,
          message: 'This email is already subscribed to the Growfinty newsletter.',
          subscriber
        });
      }
      res.status(201).json({
        success: true,
        alreadySubscribed: false,
        message: 'Successfully subscribed to the Growfinty newsletter!',
        subscriber
      });
    } catch (error) {
      next(error);
    }
  },

  async getWishlist(req, res, next) {
    try {
      const items = await platformService.getWishlist(req.user.id);
      res.json({ success: true, items });
    } catch (error) {
      next(error);
    }
  },

  async addToWishlist(req, res, next) {
    try {
      const { itemType, itemId, title, slug, thumbnail } = req.body;
      if (!itemType || !itemId || !title || !slug) {
        return res.status(400).json({ success: false, error: { message: 'itemType, itemId, title, and slug are required.' } });
      }
      const item = await platformService.addToWishlist(req.user.id, { itemType, itemId, title, slug, thumbnail });
      res.status(201).json({ success: true, item });
    } catch (error) {
      next(error);
    }
  },

  async removeFromWishlist(req, res, next) {
    try {
      await platformService.removeFromWishlist(req.user.id, req.params.id);
      res.json({ success: true, message: 'Removed from wishlist.' });
    } catch (error) {
      next(error);
    }
  }
};

import { blogService } from '../services/blogService.js';

export const blogController = {
  async getAll(req, res, next) {
    try {
      const { category, search, tag } = req.query;
      const posts = await blogService.getPublished({ category, search, tag });
      res.json({ success: true, count: posts.length, posts });
    } catch (error) {
      next(error);
    }
  },

  async getBySlug(req, res, next) {
    try {
      const post = await blogService.getBySlug(req.params.slug);
      if (!post) {
        return res.status(404).json({ success: false, error: { message: 'Blog post not found.' } });
      }
      res.json({ success: true, post });
    } catch (error) {
      next(error);
    }
  }
};

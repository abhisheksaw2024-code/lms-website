import { resourceService } from '../services/resourceService.js';

export const resourceController = {
  async getAll(req, res, next) {
    try {
      const { category, search } = req.query;
      const resources = await resourceService.getPublished({ category, search });
      res.json({ success: true, count: resources.length, resources });
    } catch (error) {
      next(error);
    }
  },

  async download(req, res, next) {
    try {
      const resource = await resourceService.recordDownload(req.params.id);
      if (!resource) {
        return res.status(404).json({ success: false, error: { message: 'Resource not found.' } });
      }
      res.json({ success: true, downloadUrl: resource.downloadUrl, title: resource.title });
    } catch (error) {
      next(error);
    }
  }
};

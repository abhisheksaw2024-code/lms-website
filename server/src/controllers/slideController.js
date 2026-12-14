import { slideService } from '../services/slideService.js';
import { uploadImageBuffer, deleteImage } from '../config/cloudinary.js';

/**
 * Validates linkUrl:
 * - Allows relative internal paths starting with single '/' (rejects '//' protocol-relative)
 * - Allows absolute URLs starting with http:// or https://
 * - Rejects javascript:, data:, and all other dangerous schemes
 */
export const validateLinkUrl = (url) => {
  if (url === undefined || url === null) return { isValid: true, normalized: null };
  if (typeof url !== 'string') return { isValid: false, message: 'Link URL must be a string.' };

  const trimmed = url.trim();
  if (trimmed === '') return { isValid: true, normalized: null };

  // Internal relative path (e.g. /courses or /courses/python-bootcamp)
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) {
      return { isValid: false, message: 'Protocol-relative URLs starting with "//" are not allowed.' };
    }
    return { isValid: true, normalized: trimmed };
  }

  // Absolute URL
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return { isValid: true, normalized: trimmed };
    }
    return {
      isValid: false,
      message: `Invalid URL protocol "${parsed.protocol}". Only relative internal paths or http/https URLs are permitted.`
    };
  } catch {
    return {
      isValid: false,
      message: 'Invalid link URL format. Must start with "/" for internal paths or "http:// / https://" for external URLs.'
    };
  }
};

export const slideController = {
  /**
   * Public: Get active slides for homepage
   * GET /api/slides
   */
  async getActiveSlides(req, res, next) {
    try {
      const slides = await slideService.getActiveSlides();
      res.set?.('Cache-Control', 'public, max-age=30, stale-while-revalidate=60');
      res.status(200).json({
        success: true,
        count: slides.length,
        slides
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Admin: List all slides
   * GET /api/admin/slides
   */
  async getAllSlides(req, res, next) {
    try {
      const slides = await slideService.getAllSlides();
      res.status(200).json({
        success: true,
        count: slides.length,
        slides
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Admin: Create a new slide
   * POST /api/admin/slides
   */
  async createSlide(req, res, next) {
    let uploadedPublicId = null;
    try {
      let { imageUrl, imagePublicId, title, linkUrl, order, isActive } = req.body;

      // 1. Title validation (max 150 chars)
      if (title && typeof title === 'string' && title.trim().length > 150) {
        return res.status(400).json({
          success: false,
          error: { message: 'Slide title cannot exceed 150 characters.' }
        });
      }

      // 2. Link URL validation
      if (linkUrl !== undefined && linkUrl !== null) {
        const urlCheck = validateLinkUrl(linkUrl);
        if (!urlCheck.isValid) {
          return res.status(400).json({
            success: false,
            error: { message: urlCheck.message }
          });
        }
        linkUrl = urlCheck.normalized;
      }

      // 3. Handle image upload from file if present
      if (req.file) {
        const uploadResult = await uploadImageBuffer(req.file.buffer, {
          folder: 'growfinty/slides'
        });
        imageUrl = uploadResult.url;
        imagePublicId = uploadResult.publicId;
        uploadedPublicId = uploadResult.publicId;
      }

      if (!imageUrl) {
        return res.status(400).json({
          success: false,
          error: { message: 'An image file or imageUrl is required.' }
        });
      }

      // Convert string booleans from multipart form-data
      if (typeof isActive === 'string') {
        isActive = isActive === 'true' || isActive === '1';
      }

      try {
        const slide = await slideService.createSlide({
          imageUrl,
          imagePublicId,
          title,
          linkUrl,
          order,
          isActive
        });

        res.status(201).json({
          success: true,
          message: 'Slide created successfully.',
          slide
        });
      } catch (createErr) {
        // Clean up newly uploaded image in Cloudinary if persistence fails
        if (uploadedPublicId) {
          deleteImage(uploadedPublicId).catch((delErr) =>
            console.warn(`[Cloudinary] Failed to clean up orphaned image ${uploadedPublicId}:`, delErr.message)
          );
        }
        throw createErr;
      }
    } catch (error) {
      next(error);
    }
  },

  /**
   * Admin: Update an existing slide
   * PUT /api/admin/slides/:id
   */
  async updateSlide(req, res, next) {
    let uploadedPublicId = null;
    try {
      const { id } = req.params;
      let { imageUrl, imagePublicId, title, linkUrl, order, isActive } = req.body;

      // 1. Title validation (max 150 chars)
      if (title && typeof title === 'string' && title.trim().length > 150) {
        return res.status(400).json({
          success: false,
          error: { message: 'Slide title cannot exceed 150 characters.' }
        });
      }

      // 2. Link URL validation
      if (linkUrl !== undefined && linkUrl !== null) {
        const urlCheck = validateLinkUrl(linkUrl);
        if (!urlCheck.isValid) {
          return res.status(400).json({
            success: false,
            error: { message: urlCheck.message }
          });
        }
        linkUrl = urlCheck.normalized;
      }

      // 3. Handle new file upload if provided
      if (req.file) {
        const uploadResult = await uploadImageBuffer(req.file.buffer, {
          folder: 'growfinty/slides'
        });
        imageUrl = uploadResult.url;
        imagePublicId = uploadResult.publicId;
        uploadedPublicId = uploadResult.publicId;
      }

      if (typeof isActive === 'string') {
        isActive = isActive === 'true' || isActive === '1';
      }

      try {
        const slide = await slideService.updateSlide(id, {
          imageUrl,
          imagePublicId,
          title,
          linkUrl,
          order,
          isActive
        });

        res.status(200).json({
          success: true,
          message: 'Slide updated successfully.',
          slide
        });
      } catch (updateErr) {
        // Clean up newly uploaded image if update fails
        if (uploadedPublicId) {
          deleteImage(uploadedPublicId).catch((delErr) =>
            console.warn(`[Cloudinary] Failed to clean up orphaned image ${uploadedPublicId}:`, delErr.message)
          );
        }
        throw updateErr;
      }
    } catch (error) {
      next(error);
    }
  },

  /**
   * Admin: Toggle slide status (active vs inactive)
   * PATCH /api/admin/slides/:id/status
   */
  async toggleStatus(req, res, next) {
    try {
      const { id } = req.params;
      const slide = await slideService.toggleSlideStatus(id);

      res.status(200).json({
        success: true,
        message: `Slide is now ${slide.isActive ? 'active' : 'inactive'}.`,
        slide
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Admin: Reorder slides
   * PATCH /api/admin/slides/reorder
   */
  async reorderSlides(req, res, next) {
    try {
      const { slideIds } = req.body;

      if (!Array.isArray(slideIds) || slideIds.length === 0) {
        return res.status(400).json({
          success: false,
          error: { message: 'slideIds must be a non-empty array of slide IDs.' }
        });
      }

      if (slideIds.some((id) => typeof id !== 'string' || !id.trim())) {
        return res.status(400).json({
          success: false,
          error: { message: 'slideIds array must contain valid non-empty string IDs.' }
        });
      }

      const result = await slideService.reorderSlides(slideIds);

      res.status(200).json({
        success: true,
        message: 'Slides reordered successfully.',
        result
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Admin: Delete a slide
   * DELETE /api/admin/slides/:id
   */
  async deleteSlide(req, res, next) {
    try {
      const { id } = req.params;
      const result = await slideService.deleteSlide(id);

      res.status(200).json({
        success: true,
        message: result.message || 'Slide deleted successfully.'
      });
    } catch (error) {
      next(error);
    }
  }
};

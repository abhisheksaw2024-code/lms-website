import { prisma } from '../config/db.js';
import { deleteImage } from '../config/cloudinary.js';
import { ENV } from '../config/env.js';
import crypto from 'crypto';

// In-memory fallback slides for development/testing when PostgreSQL table is not yet migrated
let memorySlides = [
  {
    id: 'slide-default-1',
    imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1600&auto=format&fit=crop&q=80',
    imagePublicId: null,
    title: 'Master Technical Skills Through Project-Based Learning',
    linkUrl: '/courses',
    order: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'slide-default-2',
    imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1600&auto=format&fit=crop&q=80',
    imagePublicId: null,
    title: 'Full-Stack Web Development Bootcamp',
    linkUrl: '/courses/fullstack-web-development-bootcamp',
    order: 2,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

let isPrismaSlideAvailable = null;

/**
 * Check database table availability.
 * Only caches true once confirmed; does NOT permanently cache false so the
 * service auto-recovers on subsequent requests when the table is created.
 */
async function checkDatabaseAvailability() {
  if (process.env.USE_IN_MEMORY_TESTS === 'true') return false;
  if (isPrismaSlideAvailable === true) return true;
  try {
    await prisma.$queryRaw`SELECT 1 FROM "hero_slides" LIMIT 1`;
    isPrismaSlideAvailable = true;
    return true;
  } catch (err) {
    // Attempt idempotent schema creation if table was not migrated
    try {
      await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "hero_slides" (
          "id" TEXT NOT NULL PRIMARY KEY,
          "imageUrl" TEXT NOT NULL,
          "imagePublicId" TEXT,
          "title" TEXT,
          "linkUrl" TEXT,
          "order" INTEGER NOT NULL DEFAULT 0,
          "isActive" BOOLEAN NOT NULL DEFAULT true,
          "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
          "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
        );
        CREATE INDEX IF NOT EXISTS "hero_slides_isActive_order_idx" ON "hero_slides"("isActive", "order");
      `);
      isPrismaSlideAvailable = true;
      return true;
    } catch (createErr) {
      // Do NOT cache false permanently — allow recheck on subsequent requests
      isPrismaSlideAvailable = null;
      return false;
    }
  }
}

/**
 * In production, reject slide write operations if the database table is unavailable
 * rather than silently storing slides in RAM.
 */
function assertDatabaseWriteAllowed(usePrisma) {
  if (!usePrisma && ENV.NODE_ENV === 'production') {
    const error = new Error('Database service unavailable: Slide modifications are not permitted in production without an active database.');
    error.statusCode = 503;
    throw error;
  }
}

export const slideService = {
  /**
   * Reset in-memory slides for testing
   */
  resetMemoryStore() {
    memorySlides = [
      {
        id: 'slide-default-1',
        imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=1600&auto=format&fit=crop&q=80',
        imagePublicId: null,
        title: 'Master Technical Skills Through Project-Based Learning',
        linkUrl: '/courses',
        order: 1,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'slide-default-2',
        imageUrl: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1600&auto=format&fit=crop&q=80',
        imagePublicId: null,
        title: 'Full-Stack Web Development Bootcamp',
        linkUrl: '/courses/fullstack-web-development-bootcamp',
        order: 2,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
  },

  /**
   * Clear in-memory slides for testing
   */
  clearMemoryStore() {
    memorySlides = [];
  },

  /**
   * Get all active slides for the public homepage in ascending order
   */
  async getActiveSlides() {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      let slides = await prisma.heroSlide.findMany({
        where: { isActive: true },
        orderBy: { order: 'asc' }
      });

      // If database has 0 slides, seed initial curated slides
      if (slides.length === 0) {
        try {
          const totalCount = await prisma.heroSlide.count();
          if (totalCount === 0) {
            for (const s of memorySlides) {
              await prisma.heroSlide.create({
                data: {
                  id: s.id,
                  imageUrl: s.imageUrl,
                  imagePublicId: s.imagePublicId,
                  title: s.title,
                  linkUrl: s.linkUrl,
                  order: s.order,
                  isActive: s.isActive
                }
              });
            }
            slides = await prisma.heroSlide.findMany({
              where: { isActive: true },
              orderBy: { order: 'asc' }
            });
          }
        } catch (err) {
          console.warn('Auto-seed hero slides notice:', err.message);
          return memorySlides.filter((s) => s.isActive).sort((a, b) => a.order - b.order);
        }
      }

      return slides;
    }

    return memorySlides
      .filter((s) => s.isActive)
      .sort((a, b) => a.order - b.order);
  },

  /**
   * Get all slides (active and inactive) for admin management
   */
  async getAllSlides() {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.heroSlide.findMany({
        orderBy: { order: 'asc' }
      });
    }

    return [...memorySlides].sort((a, b) => a.order - b.order);
  },

  /**
   * Get a single slide by ID
   */
  async getById(id) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.heroSlide.findUnique({
        where: { id }
      });
    }

    return memorySlides.find((s) => s.id === id) || null;
  },

  /**
   * Create a new hero slide
   */
  async createSlide({ imageUrl, imagePublicId = null, title = null, linkUrl = null, order, isActive = true }) {
    if (!imageUrl) {
      throw new Error('Image URL is required to create a slide.');
    }

    const usePrisma = await checkDatabaseAvailability();
    assertDatabaseWriteAllowed(usePrisma);

    // Determine default order (highest order + 1)
    let calculatedOrder = order !== undefined && order !== null ? parseInt(order, 10) : null;
    if (calculatedOrder === null || isNaN(calculatedOrder) || calculatedOrder < 0) {
      if (usePrisma) {
        const lastSlide = await prisma.heroSlide.findFirst({
          orderBy: { order: 'desc' }
        });
        calculatedOrder = lastSlide ? lastSlide.order + 1 : 1;
      } else {
        const maxOrder = memorySlides.reduce((max, s) => Math.max(max, s.order), 0);
        calculatedOrder = maxOrder + 1;
      }
    }

    const slideData = {
      imageUrl,
      imagePublicId,
      title: title ? String(title).trim() : null,
      linkUrl: linkUrl ? String(linkUrl).trim() : null,
      order: calculatedOrder,
      isActive: Boolean(isActive)
    };

    if (usePrisma) {
      return await prisma.heroSlide.create({
        data: slideData
      });
    }

    const newSlide = {
      id: `slide-${crypto.randomUUID()}`,
      ...slideData,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    memorySlides.push(newSlide);
    return newSlide;
  },

  /**
   * Update an existing slide (safely deletes old Cloudinary asset AFTER successful update)
   */
  async updateSlide(id, { imageUrl, imagePublicId, title, linkUrl, order, isActive }) {
    const usePrisma = await checkDatabaseAvailability();
    assertDatabaseWriteAllowed(usePrisma);

    const existing = await this.getById(id);
    if (!existing) {
      throw new Error(`Slide with ID '${id}' not found.`);
    }

    // Capture old publicId to clean up AFTER update succeeds
    const oldPublicId = (imageUrl && imageUrl !== existing.imageUrl && existing.imagePublicId)
      ? existing.imagePublicId
      : null;

    const updateData = {
      ...(imageUrl !== undefined ? { imageUrl } : {}),
      ...(imagePublicId !== undefined ? { imagePublicId } : {}),
      ...(title !== undefined ? { title: title ? String(title).trim() : null } : {}),
      ...(linkUrl !== undefined ? { linkUrl: linkUrl ? String(linkUrl).trim() : null } : {}),
      ...(order !== undefined && order !== null ? { order: parseInt(order, 10) } : {}),
      ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {})
    };

    let updated;
    if (usePrisma) {
      updated = await prisma.heroSlide.update({
        where: { id },
        data: updateData
      });
    } else {
      Object.assign(existing, updateData, { updatedAt: new Date() });
      updated = existing;
    }

    // Safely delete old Cloudinary image only AFTER the update has succeeded
    if (oldPublicId) {
      deleteImage(oldPublicId).catch((err) =>
        console.warn(`[Cloudinary] Cleanup failed for old slide image ${oldPublicId}:`, err.message)
      );
    }

    return updated;
  },

  /**
   * Toggle a slide's active status
   */
  async toggleSlideStatus(id) {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error(`Slide with ID '${id}' not found.`);
    }

    return await this.updateSlide(id, { isActive: !existing.isActive });
  },

  /**
   * Reorder slides based on an ordered array of slide IDs
   */
  async reorderSlides(slideIds) {
    if (!Array.isArray(slideIds) || slideIds.length === 0) {
      throw new Error('slideIds must be a non-empty array of slide IDs.');
    }

    const usePrisma = await checkDatabaseAvailability();
    assertDatabaseWriteAllowed(usePrisma);

    if (usePrisma) {
      await Promise.all(
        slideIds.map((id, index) =>
          prisma.heroSlide.update({
            where: { id },
            data: { order: index + 1 }
          }).catch((err) => {
            console.warn(`[SlideReorder] Failed updating order for slide ${id}:`, err.message);
          })
        )
      );
      return { success: true, count: slideIds.length };
    }

    const slideMap = new Map(memorySlides.map((s) => [s.id, s]));
    const reordered = [];

    slideIds.forEach((id, index) => {
      const slide = slideMap.get(id);
      if (slide) {
        slide.order = index + 1;
        reordered.push(slide);
      }
    });

    return { success: true, count: reordered.length };
  },

  /**
   * Delete a slide (and safely remove its Cloudinary image after deletion)
   */
  async deleteSlide(id) {
    const usePrisma = await checkDatabaseAvailability();
    assertDatabaseWriteAllowed(usePrisma);

    const existing = await this.getById(id);
    if (!existing) {
      throw new Error(`Slide with ID '${id}' not found.`);
    }

    if (usePrisma) {
      await prisma.heroSlide.delete({
        where: { id }
      });
    } else {
      memorySlides = memorySlides.filter((s) => s.id !== id);
    }

    // Safely delete Cloudinary asset after successful record removal
    if (existing.imagePublicId) {
      deleteImage(existing.imagePublicId).catch((err) =>
        console.warn(`[Cloudinary] Cleanup failed for deleted slide image ${existing.imagePublicId}:`, err.message)
      );
    }

    return { success: true, message: 'Slide deleted successfully.' };
  }
};

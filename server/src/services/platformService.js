import crypto from 'crypto';
import { prisma } from '../config/db.js';
import { isDatabaseAvailable } from '../utils/dbHelper.js';
import { courseService } from './courseService.js';
import { digitalStoreService } from './digitalStoreService.js';
import { affiliateService } from './affiliateService.js';
import { blogService } from './blogService.js';
import { resourceService } from './resourceService.js';

let memoryWishlist = [];
let memorySubscribers = [];

export const platformService = {
  async globalSearch(query = '') {
    const q = query.trim();
    if (!q) {
      return { courses: [], digitalProducts: [], affiliateProducts: [], blogPosts: [], resources: [] };
    }
    const [courses, digitalProducts, affiliateProducts, blogPosts, resources] = await Promise.all([
      courseService.getPublishedCourses({ search: q }),
      digitalStoreService.getPublished({ search: q }),
      affiliateService.getPublished({ search: q }),
      blogService.getPublished({ search: q }),
      resourceService.getPublished({ search: q }),
    ]);
    return { courses, digitalProducts, affiliateProducts, blogPosts, resources };
  },

  async subscribeNewsletter(email) {
    const normalized = String(email || '').trim().toLowerCase();
    if (!normalized || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      throw Object.assign(new Error('Please provide a valid email address.'), { statusCode: 400 });
    }

    const useMemoryOnly = process.env.USE_IN_MEMORY_TESTS === 'true' || !process.env.DATABASE_URL;
    if (!useMemoryOnly) {
      try {
        const existing = await prisma.newsletterSubscriber.findUnique({ where: { email: normalized } });
        if (existing && existing.isActive) {
          return { subscriber: existing, alreadySubscribed: true };
        }
        const subscriber = await prisma.newsletterSubscriber.upsert({
          where: { email: normalized },
          update: { isActive: true },
          create: { email: normalized, isActive: true }
        });
        return { subscriber, alreadySubscribed: false };
      } catch (err) {
        throw Object.assign(
          new Error('Unable to save your subscription right now. Please try again in a moment.'),
          { statusCode: 503, cause: err }
        );
      }
    }

    const existing = memorySubscribers.find((s) => s.email === normalized);
    if (existing) {
      if (existing.isActive) {
        return { subscriber: existing, alreadySubscribed: true };
      }
      existing.isActive = true;
      return { subscriber: existing, alreadySubscribed: false };
    }
    const sub = { id: crypto.randomUUID(), email: normalized, isActive: true, subscribedAt: new Date() };
    memorySubscribers.unshift(sub);
    return { subscriber: sub, alreadySubscribed: false };
  },

  async getNewsletterSubscribers() {
    if (await isDatabaseAvailable()) {
      return prisma.newsletterSubscriber.findMany({ orderBy: { subscribedAt: 'desc' } });
    }
    return memorySubscribers;
  },

  async getWishlist(userId) {
    if (await isDatabaseAvailable()) {
      return prisma.wishlistItem.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' }
      });
    }
    return memoryWishlist.filter((w) => w.userId === userId);
  },

  async addToWishlist(userId, { itemType, itemId, title, slug, thumbnail = null }) {
    if (await isDatabaseAvailable()) {
      return prisma.wishlistItem.upsert({
        where: { userId_itemType_itemId: { userId, itemType, itemId } },
        update: { title, slug, thumbnail },
        create: { userId, itemType, itemId, title, slug, thumbnail }
      });
    }
    const existing = memoryWishlist.find(
      (w) => w.userId === userId && w.itemType === itemType && w.itemId === itemId
    );
    if (existing) return existing;
    const item = { id: crypto.randomUUID(), userId, itemType, itemId, title, slug, thumbnail, createdAt: new Date() };
    memoryWishlist.unshift(item);
    return item;
  },

  async removeFromWishlist(userId, id) {
    if (await isDatabaseAvailable()) {
      return prisma.wishlistItem.deleteMany({ where: { id, userId } });
    }
    memoryWishlist = memoryWishlist.filter((w) => !(w.id === id && w.userId === userId));
    return { deleted: true };
  }
};

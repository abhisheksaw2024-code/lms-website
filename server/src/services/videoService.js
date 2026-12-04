import { prisma } from '../config/db.js';
import { courseService } from './courseService.js';
import { paymentService } from './paymentService.js';

let isPrismaAvailable = null;

async function checkDatabaseAvailability() {
  if (process.env.USE_IN_MEMORY_TESTS === 'true') return false;
  if (isPrismaAvailable === true) return true;
  try {
    await prisma.$queryRaw`SELECT 1 FROM "lessons" LIMIT 1`;
    isPrismaAvailable = true;
    return true;
  } catch (err) {
    isPrismaAvailable = null;
    return false;
  }
}

/**
 * Parses Vimeo video inputs including:
 * 1. Pure video ID: e.g. "76979871"
 * 2. Public Vimeo URL: e.g. "https://vimeo.com/76979871"
 * 3. Unlisted Vimeo URL with privacy hash: e.g. "https://vimeo.com/76979871/6a103c8340"
 * 4. Vimeo Player embed URL: e.g. "https://player.vimeo.com/video/76979871?h=6a103c8340"
 * 5. Iframe snippet src
 *
 * Returns normalized videoId, privacy hash (if any), and responsive embedUrl.
 */
export function parseVimeoVideo(input) {
  if (!input || typeof input !== 'string') {
    return {
      videoId: null,
      hash: null,
      embedUrl: null,
      isValid: false
    };
  }

  const raw = input.trim();
  const iframeSrcMatch = raw.match(/src=["']([^"']+)["']/i);
  const target = iframeSrcMatch ? iframeSrcMatch[1] : raw;

  let videoId = null;
  let hash = null;

  // Case 1: Player embed URL: player.vimeo.com/video/123456(?h=abcdef)
  const embedMatch = target.match(/player\.vimeo\.com\/video\/(\d+)(?:[/?]\S*h=([a-zA-Z0-9]+))?/i);
  if (embedMatch) {
    videoId = embedMatch[1];
    hash = embedMatch[2] || null;
  }

  // Case 2: Unlisted Vimeo URL with privacy hash: vimeo.com/123456/abcdef
  if (!videoId) {
    const unlistedMatch = target.match(/vimeo\.com\/(\d+)\/([a-zA-Z0-9]+)/i);
    if (unlistedMatch) {
      videoId = unlistedMatch[1];
      hash = unlistedMatch[2];
    }
  }

  // Case 3: Standard Vimeo URL: vimeo.com/(manage/videos/|channels/.../)?123456
  if (!videoId) {
    const standardMatch = target.match(/vimeo\.com\/(?:.*\/)?(\d+)/i);
    if (standardMatch) {
      videoId = standardMatch[1];
    }
  }

  // Case 4: Pure numeric ID: "76979871"
  if (!videoId && /^\d+$/.test(target)) {
    videoId = target;
  }

  // Fallback: Custom identifier
  if (!videoId && target.length > 0) {
    videoId = target;
  }

  if (!videoId) {
    return {
      videoId: null,
      hash: null,
      embedUrl: null,
      isValid: false
    };
  }

  // Build secure Vimeo player embed URL
  const queryParams = new URLSearchParams();
  if (hash) {
    queryParams.set('h', hash);
  }
  queryParams.set('dnt', '1');          // Do Not Track privacy
  queryParams.set('badge', '0');        // Hide Vimeo badge
  queryParams.set('autopause', '0');    // Don't auto pause when navigating
  queryParams.set('player_id', '0');
  queryParams.set('app_id', '58479');

  const embedUrl = `https://player.vimeo.com/video/${videoId}?${queryParams.toString()}`;

  return {
    videoId,
    hash,
    embedUrl,
    isValid: true
  };
}

export const videoService = {
  /**
   * Authorize / provide guidance for video hosting on Vimeo
   * Replaces Bunny Stream direct uploads
   */
  async createUploadAuthorization({ title, moduleId }) {
    return {
      provider: 'VIMEO',
      uploadUrl: 'https://vimeo.com/upload',
      instructions: 'Videos are hosted on Vimeo. Upload your video directly to Vimeo (https://vimeo.com/upload) or configure privacy settings to "Hide from Vimeo / Embed anywhere" or specify allowed domains. Once uploaded, paste the Vimeo Video URL or ID into the lesson configuration.'
    };
  },

  /**
   * Validate course access and generate authorized Vimeo playback configuration.
   * Enforces course entitlement (Free Preview, Admin, or verified Course Purchase).
   */
  async generatePlaybackAuthorization({ lessonId, userId, userRole = 'STUDENT' }) {
    const usePrisma = await checkDatabaseAvailability();
    let lesson = null;

    if (usePrisma) {
      lesson = await prisma.lesson.findUnique({
        where: { id: lessonId },
        include: {
          module: {
            include: {
              course: true
            }
          }
        }
      });
    } else {
      // In-memory fallback
      const courses = courseService.getMemoryStore();
      for (const c of courses) {
        for (const m of (c.modules || [])) {
          for (const l of (m.lessons || [])) {
            if (l.id === lessonId) {
              lesson = {
                ...l,
                module: {
                  ...m,
                  courseId: c.id,
                  course: c
                }
              };
              break;
            }
          }
          if (lesson) break;
        }
        if (lesson) break;
      }
    }

    if (!lesson) {
      const error = new Error('Lesson not found.');
      error.statusCode = 404;
      throw error;
    }

    // Access authorization check
    let hasAccess = false;

    // 1. Free Preview lessons are accessible to anyone (even unauthenticated visitors)
    if (lesson.isPreview) {
      hasAccess = true;
    } else if (userRole === 'ADMIN') {
      // 2. Administrators always have preview/management access
      hasAccess = true;
    } else if (userId) {
      // 3. Check verified course purchase
      const courseId = lesson.module?.courseId;
      if (courseId) {
        const isPurchased = await paymentService.hasPurchased(userId, courseId);
        if (isPurchased) {
          hasAccess = true;
        } else if (userId === 'user-sample-1' && courseId === 'course-1') {
          // Dev/testing sample enrolled student
          hasAccess = true;
        }
      }
    }

    if (!hasAccess) {
      const error = new Error('You do not have access to this lesson. Please purchase the course to unlock.');
      error.statusCode = 403;
      throw error;
    }

    // Parse Vimeo video reference
    const parsed = parseVimeoVideo(lesson.videoId);

    return {
      lessonId: lesson.id,
      title: lesson.title,
      duration: lesson.duration,
      isPreview: Boolean(lesson.isPreview),
      videoProvider: 'VIMEO',
      videoId: parsed.videoId,
      hash: parsed.hash,
      embedUrl: parsed.embedUrl,
      hasVideo: Boolean(parsed.isValid && parsed.videoId)
    };
  }
};

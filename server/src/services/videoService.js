import crypto from 'crypto';
import { prisma } from '../config/db.js';
import { ENV } from '../config/env.js';

let isPrismaAvailable = null;

async function checkDatabaseAvailability() {
  if (isPrismaAvailable !== null) return isPrismaAvailable;
  try {
    await prisma.$queryRaw`SELECT 1`;
    isPrismaAvailable = true;
  } catch (err) {
    isPrismaAvailable = false;
  }
  return isPrismaAvailable;
}

export const videoService = {
  /**
   * Authorize a direct-to-provider video upload for an admin
   * Never routes large MP4 files through the Node.js server!
   */
  async createUploadAuthorization({ title, moduleId }) {
    const providerVideoId = `vid_${crypto.randomBytes(8).toString('hex')}`;
    const expiresAt = Math.floor(Date.now() / 1000) + 3600; // 1 hour validity

    // Generate cryptographic upload signature
    const signaturePayload = `${providerVideoId}-${expiresAt}`;
    const uploadToken = crypto
      .createHmac('sha256', ENV.JWT_SECRET)
      .update(signaturePayload)
      .digest('hex');

    // Bunny Stream / Provider direct upload endpoint format
    const uploadUrl = `https://video.grofinity.com/api/upload/${providerVideoId}?token=${uploadToken}&expires=${expiresAt}`;

    return {
      provider: 'BUNNY_STREAM',
      providerVideoId,
      uploadUrl,
      uploadToken,
      expiresAt: new Date(expiresAt * 1000).toISOString()
    };
  },

  /**
   * Validate course access and generate a short-lived signed playback token
   * Valid for 2 hours only. Enforces course entitlement.
   */
  async generatePlaybackAuthorization({ lessonId, userId, userRole = 'STUDENT' }) {
    const usePrisma = await checkDatabaseAvailability();
    let lesson;
    let hasAccess = false;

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

      if (!lesson) {
        const error = new Error('Lesson not found.');
        error.statusCode = 404;
        throw error;
      }

      // 1. Free Preview lessons are accessible to anyone
      if (lesson.isPreview) {
        hasAccess = true;
      } else if (userRole === 'ADMIN') {
        // 2. Administrators always have preview/management access
        hasAccess = true;
      } else if (userId) {
        // 3. Check verified course purchase in Purchase table
        const purchase = await prisma.purchase.findUnique({
          where: {
            userId_courseId: {
              userId,
              courseId: lesson.module.courseId
            }
          }
        });

        if (purchase && purchase.status === 'COMPLETED') {
          hasAccess = true;
        }
      }
    } else {
      // In-memory fallback
      lesson = {
        id: lessonId,
        title: 'Development Video Lesson',
        description: 'Interactive lesson stream',
        duration: 900,
        isPreview: lessonId === 'les-1' || lessonId === 'les-2' || lessonId === 'preview-lesson',
        videoId: 'b-stream-demo-123',
        videoProvider: 'BUNNY_STREAM',
        module: {
          id: 'mod-1',
          courseId: 'course-1',
          course: {
            id: 'course-1',
            title: 'Full-Stack Web Development Bootcamp'
          }
        }
      };

      if (lesson.isPreview || userRole === 'ADMIN' || userId === 'user-sample-1') {
        hasAccess = true;
      }
    }

    if (!hasAccess) {
      const error = new Error('You do not have access to this lesson. Please purchase the course to unlock.');
      error.statusCode = 403;
      throw error;
    }

    // Generate short-lived signed playback token (valid 2 hours)
    const expires = Math.floor(Date.now() / 1000) + 7200;
    const tokenSecret = ENV.JWT_SECRET;
    const videoId = lesson.videoId || 'demo-video-guid';

    const rawToken = `${videoId}-${expires}`;
    const signedToken = crypto
      .createHmac('sha256', tokenSecret)
      .update(rawToken)
      .digest('hex');

    // HLS adaptive bitrate stream URL with signed authentication
    const streamUrl = `https://stream.grofinity.com/${videoId}/playlist.m3u8?token=${signedToken}&expires=${expires}`;

    return {
      lessonId: lesson.id,
      title: lesson.title,
      duration: lesson.duration,
      isPreview: lesson.isPreview,
      videoProvider: lesson.videoProvider || 'BUNNY_STREAM',
      videoId,
      streamUrl,
      signedToken,
      expiresAt: new Date(expires * 1000).toISOString()
    };
  }
};


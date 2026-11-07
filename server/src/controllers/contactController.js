import { emailService } from '../services/emailService.js';
import { prisma } from '../config/db.js';

// In-memory rate limiting store for spam protection fallback:
// Key: client IP -> Array of submission timestamps
const ipSubmissions = new Map();

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_SUBMISSIONS_PER_WINDOW = 5;

let isContactTableAvailable = null;

async function checkDatabaseAvailability() {
  if (isContactTableAvailable !== null) return isContactTableAvailable;
  try {
    await prisma.$queryRaw`SELECT 1 FROM "contact_messages" LIMIT 1`;
    isContactTableAvailable = true;
  } catch (err) {
    isContactTableAvailable = false;
  }
  return isContactTableAvailable;
}

/**
 * Clean up expired in-memory rate limiting entries periodically
 */
function cleanupExpiredRateLimits() {
  const now = Date.now();
  for (const [ip, timestamps] of ipSubmissions.entries()) {
    const valid = timestamps.filter(ts => now - ts < RATE_LIMIT_WINDOW_MS);
    if (valid.length === 0) {
      ipSubmissions.delete(ip);
    } else {
      ipSubmissions.set(ip, valid);
    }
  }
}

export const contactController = {
  /**
   * Process and dispatch a contact form submission
   * POST /api/contact
   */
  async submitContact(req, res, next) {
    try {
      const { name, email, subject, message, website } = req.body;
      const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '127.0.0.1';

      // ── 1. Spam Protection: Honeypot Check ──
      // Real humans leave the hidden "website" field empty; automated spam bots fill it.
      if (website && typeof website === 'string' && website.trim() !== '') {
        // Silently return success to avoid educating the bot
        return res.status(200).json({
          success: true,
          message: 'Thank you! Your message has been received.'
        });
      }

      // ── 2. Spam Protection: Persistent + In-Memory IP Rate Limiting ──
      const usePrisma = await checkDatabaseAvailability();
      let isRateLimited = false;

      if (usePrisma) {
        try {
          const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS);
          const recentCount = await prisma.contactMessage.count({
            where: {
              ipAddress: clientIp,
              createdAt: { gte: windowStart }
            }
          });
          if (recentCount >= MAX_SUBMISSIONS_PER_WINDOW) {
            isRateLimited = true;
          }
        } catch (err) {
          console.warn('PostgreSQL rate limit check failed, falling back to memory store:', err.message);
        }
      }

      if (!isRateLimited) {
        cleanupExpiredRateLimits();
        const now = Date.now();
        const userTimestamps = ipSubmissions.get(clientIp) || [];
        const recentSubmissions = userTimestamps.filter(ts => now - ts < RATE_LIMIT_WINDOW_MS);
        if (recentSubmissions.length >= MAX_SUBMISSIONS_PER_WINDOW) {
          isRateLimited = true;
        }
      }

      if (isRateLimited) {
        return res.status(429).json({
          success: false,
          error: {
            message: 'Too many messages sent from this network. Please wait a few minutes before trying again.'
          }
        });
      }

      // ── 3. Strict Validation ──
      if (!name || typeof name !== 'string' || name.trim().length < 2) {
        return res.status(400).json({
          success: false,
          error: { message: 'Please provide your full name (at least 2 characters).' }
        });
      }

      if (name.trim().length > 100) {
        return res.status(400).json({
          success: false,
          error: { message: 'Name cannot exceed 100 characters.' }
        });
      }

      if (!email || typeof email !== 'string') {
        return res.status(400).json({
          success: false,
          error: { message: 'Email address is required.' }
        });
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim()) || email.trim().length > 255) {
        return res.status(400).json({
          success: false,
          error: { message: 'Please provide a valid email address.' }
        });
      }

      if (!subject || typeof subject !== 'string' || subject.trim().length < 3) {
        return res.status(400).json({
          success: false,
          error: { message: 'Please enter a subject (at least 3 characters).' }
        });
      }

      if (subject.trim().length > 200) {
        return res.status(400).json({
          success: false,
          error: { message: 'Subject cannot exceed 200 characters.' }
        });
      }

      if (!message || typeof message !== 'string' || message.trim().length < 15) {
        return res.status(400).json({
          success: false,
          error: { message: 'Please provide a slightly more descriptive message (at least 15 characters).' }
        });
      }

      if (message.trim().length > 3000) {
        return res.status(400).json({
          success: false,
          error: { message: 'Message is too long. Please limit your message to 3000 characters.' }
        });
      }

      // ── 4. Spam Protection: Link Flooding Prevention ──
      const linkMatches = message.match(/https?:\/\/[^\s]+/gi) || [];
      if (linkMatches.length > 4) {
        return res.status(400).json({
          success: false,
          error: { message: 'Your message contains too many links. Please remove promotional links.' }
        });
      }

      // Record in memory store for rate limiting
      const now = Date.now();
      const currentTimestamps = ipSubmissions.get(clientIp) || [];
      currentTimestamps.push(now);
      ipSubmissions.set(clientIp, currentTimestamps);

      // Persist contact message record to PostgreSQL if available
      if (usePrisma) {
        try {
          await prisma.contactMessage.create({
            data: {
              name: name.trim(),
              email: email.trim().toLowerCase(),
              subject: subject.trim(),
              message: message.trim(),
              ipAddress: clientIp
            }
          });
        } catch (err) {
          console.warn('Could not persist contact message to PostgreSQL:', err.message);
        }
      }

      // ── 5. Dispatch Email to Platform Administration ──
      const result = await emailService.sendContactInquiryEmail({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        subject: subject.trim(),
        message: message.trim(),
        ip: clientIp
      });

      return res.status(200).json({
        success: true,
        simulated: result.simulated,
        message: 'Thank you! Your message has been sent successfully. Our team will get back to you within 24-48 business hours.'
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Reset rate limits (for test isolation)
   */
  async clearRateLimits() {
    ipSubmissions.clear();
    const usePrisma = await checkDatabaseAvailability();
    if (usePrisma) {
      try {
        await prisma.contactMessage.deleteMany({});
      } catch (err) {
        // ignore in test teardown
      }
    }
  }
};

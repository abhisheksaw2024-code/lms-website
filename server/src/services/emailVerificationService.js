import crypto from 'crypto';
import { prisma } from '../config/db.js';

// In-memory fallback store
const memoryTokenStore = new Map();
const memoryUserActiveTokens = new Map();

// Verification window: 24 hours
const TOKEN_EXPIRY_MS = 24 * 60 * 60 * 1000;

let isTokenTableAvailable = null;

async function checkDatabaseAvailability() {
  if (process.env.USE_IN_MEMORY_TESTS === 'true') return false;
  if (isTokenTableAvailable !== null) return isTokenTableAvailable;
  try {
    await prisma.$queryRaw`SELECT 1 FROM "security_tokens" LIMIT 1`;
    isTokenTableAvailable = true;
  } catch (err) {
    isTokenTableAvailable = false;
  }
  return isTokenTableAvailable;
}

export const emailVerificationService = {
  /**
   * Create a new email verification token for a user.
   * Any previously pending verification token for the same user is invalidated first.
   * Stores ONLY the SHA-256 hash in persistent PostgreSQL (with in-memory fallback);
   * returns the unhashed token for email delivery.
   *
   * @param {string} userId
   * @param {string} email
   * @returns {Promise<{ rawToken: string, expiresAt: Date }>}
   */
  async createToken(userId, email) {
    if (!userId || !email) {
      throw new Error('userId and email are required to create a verification token.');
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + TOKEN_EXPIRY_MS);

    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      try {
        // Invalidate any outstanding email verification token for this user
        await prisma.securityToken.deleteMany({
          where: {
            userId,
            type: 'EMAIL_VERIFICATION'
          }
        });

        // Store ONLY the hashed token
        await prisma.securityToken.create({
          data: {
            userId,
            tokenHash,
            type: 'EMAIL_VERIFICATION',
            expiresAt
          }
        });

        return { rawToken, expiresAt };
      } catch (err) {
        console.warn('PostgreSQL verification token creation failed, using memory store:', err.message);
      }
    }

    // In-memory fallback
    if (memoryUserActiveTokens.has(userId)) {
      memoryTokenStore.delete(memoryUserActiveTokens.get(userId));
      memoryUserActiveTokens.delete(userId);
    }

    memoryTokenStore.set(tokenHash, {
      userId,
      email: email.toLowerCase().trim(),
      tokenHash,
      expiresAt,
      createdAt: new Date()
    });

    memoryUserActiveTokens.set(userId, tokenHash);

    return { rawToken, expiresAt };
  },

  /**
   * Consume a raw verification token (verify + immediately invalidate for single-use).
   *
   * @param {string} rawToken
   * @returns {Promise<{ valid: boolean, record?: object, expired?: boolean, message?: string }>}
   */
  async consumeToken(rawToken) {
    if (!rawToken || typeof rawToken !== 'string') {
      return { valid: false, message: 'Verification token is required.' };
    }

    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      try {
        const record = await prisma.securityToken.findUnique({
          where: { tokenHash },
          include: { user: true }
        });

        if (!record || record.type !== 'EMAIL_VERIFICATION') {
          return {
            valid: false,
            expired: false,
            message: 'Invalid or already used verification link. Please request a new one.'
          };
        }

        if (new Date() > record.expiresAt) {
          await prisma.securityToken.delete({ where: { id: record.id } }).catch(() => {});
          return {
            valid: false,
            expired: true,
            message: 'Verification link has expired. Please request a new one.'
          };
        }

        // Single-use: consume immediately
        await prisma.securityToken.delete({ where: { id: record.id } });

        return {
          valid: true,
          record: {
            userId: record.userId,
            email: record.user?.email
          }
        };
      } catch (err) {
        console.warn('PostgreSQL verification token consumption failed, checking memory store:', err.message);
      }
    }

    // In-memory fallback
    const record = memoryTokenStore.get(tokenHash);

    if (!record) {
      return {
        valid: false,
        expired: false,
        message: 'Invalid or already used verification link. Please request a new one.'
      };
    }

    if (Date.now() > record.expiresAt.getTime()) {
      memoryTokenStore.delete(tokenHash);
      memoryUserActiveTokens.delete(record.userId);
      return {
        valid: false,
        expired: true,
        message: 'Verification link has expired. Please request a new one.'
      };
    }

    // Single-use: consume immediately
    memoryTokenStore.delete(tokenHash);
    memoryUserActiveTokens.delete(record.userId);

    return { valid: true, record };
  },

  /**
   * Check whether a user currently has an active (unexpired) pending token.
   * Useful for rate-limiting resend requests.
   *
   * @param {string} userId
   * @returns {Promise<boolean>}
   */
  async hasPendingToken(userId) {
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      try {
        const existing = await prisma.securityToken.findFirst({
          where: {
            userId,
            type: 'EMAIL_VERIFICATION',
            expiresAt: { gt: new Date() }
          }
        });
        return Boolean(existing);
      } catch (err) {
        console.warn('PostgreSQL hasPendingToken check failed:', err.message);
      }
    }

    // In-memory fallback
    const tokenHash = memoryUserActiveTokens.get(userId);
    if (!tokenHash) return false;
    const record = memoryTokenStore.get(tokenHash);
    if (!record) return false;
    if (Date.now() > record.expiresAt.getTime()) {
      memoryTokenStore.delete(tokenHash);
      memoryUserActiveTokens.delete(userId);
      return false;
    }
    return true;
  },

  /**
   * Clear all verification tokens (for test isolation)
   */
  async clearStore() {
    const usePrisma = await checkDatabaseAvailability();
    if (usePrisma) {
      try {
        await prisma.securityToken.deleteMany({
          where: { type: 'EMAIL_VERIFICATION' }
        });
      } catch (err) {
        // Ignore during test teardown
      }
    }
    memoryTokenStore.clear();
    memoryUserActiveTokens.clear();
  }
};

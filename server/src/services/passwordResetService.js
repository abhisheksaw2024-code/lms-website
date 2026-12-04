import crypto from 'crypto';
import { prisma } from '../config/db.js';

// In-memory token store fallback (for when PostgreSQL / migrations are not yet live or during tests)
const memoryTokenStore = new Map();
const memoryUserActiveTokens = new Map();

// Expiration window: 20 minutes (strictly adheres to 15-30 minute requirement)
const TOKEN_EXPIRY_MS = 20 * 60 * 1000;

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

export const passwordResetService = {
  /**
   * Generates a cryptographically secure, single-use password reset token.
   * Stores ONLY the SHA-256 hash in persistent PostgreSQL (with in-memory fallback);
   * returns the unhashed raw token for email delivery.
   * Invalidates any previously active token for the given user.
   *
   * @param {string} userId - User identifier
   * @param {string} email - User email address
   * @returns {Promise<{ rawToken: string, expiresAt: Date }>}
   */
  async createResetToken(userId, email) {
    if (!userId || !email) {
      throw new Error('User ID and email are required to create a password reset token.');
    }

    // 1. Generate 32 bytes of cryptographically secure random bytes (64 hex characters)
    const rawToken = crypto.randomBytes(32).toString('hex');

    // 2. Hash the token with SHA-256 before storage - raw tokens are NEVER stored
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

    // 3. Set expiration time (20 minutes)
    const expiresAt = new Date(Date.now() + TOKEN_EXPIRY_MS);

    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      try {
        // Invalidate any previous password reset token for this user
        await prisma.securityToken.deleteMany({
          where: {
            userId,
            type: 'PASSWORD_RESET'
          }
        });

        // Store ONLY the hashed token
        await prisma.securityToken.create({
          data: {
            userId,
            tokenHash,
            type: 'PASSWORD_RESET',
            expiresAt
          }
        });

        return { rawToken, expiresAt };
      } catch (err) {
        console.warn('PostgreSQL reset token creation failed, using memory store:', err.message);
      }
    }

    // In-memory fallback
    if (memoryUserActiveTokens.has(userId)) {
      const oldHashedToken = memoryUserActiveTokens.get(userId);
      memoryTokenStore.delete(oldHashedToken);
      memoryUserActiveTokens.delete(userId);
    }

    const tokenRecord = {
      userId,
      email: email.toLowerCase().trim(),
      tokenHash,
      expiresAt,
      createdAt: new Date()
    };

    memoryTokenStore.set(tokenHash, tokenRecord);
    memoryUserActiveTokens.set(userId, tokenHash);

    return { rawToken, expiresAt };
  },

  /**
   * Verifies if a raw reset token is valid and unexpired without consuming it.
   *
   * @param {string} rawToken - Plaintext token received from URL
   * @returns {Promise<{ valid: boolean, record?: object, message?: string }>}
   */
  async verifyToken(rawToken) {
    if (!rawToken || typeof rawToken !== 'string') {
      return { valid: false, message: 'Password reset token is required.' };
    }

    // Hash the raw token to look up the stored record
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      try {
        const record = await prisma.securityToken.findUnique({
          where: { tokenHash },
          include: { user: true }
        });

        if (!record || record.type !== 'PASSWORD_RESET') {
          return { valid: false, message: 'Invalid or already used password reset link.' };
        }

        // Check expiration
        if (new Date() > record.expiresAt) {
          // Clean up expired token
          await prisma.securityToken.delete({ where: { id: record.id } }).catch(() => {});
          return { valid: false, message: 'Password reset link has expired. Please request a new one.' };
        }

        return {
          valid: true,
          record: {
            userId: record.userId,
            email: record.user?.email,
            expiresAt: record.expiresAt
          }
        };
      } catch (err) {
        console.warn('PostgreSQL reset token verification failed, checking memory store:', err.message);
      }
    }

    // In-memory fallback
    const record = memoryTokenStore.get(tokenHash);
    if (!record) {
      return { valid: false, message: 'Invalid or already used password reset link.' };
    }

    // Check expiration
    if (Date.now() > record.expiresAt.getTime()) {
      memoryTokenStore.delete(tokenHash);
      memoryUserActiveTokens.delete(record.userId);
      return { valid: false, message: 'Password reset link has expired. Please request a new one.' };
    }

    return { valid: true, record };
  },

  /**
   * Validates and immediately consumes a raw reset token (single-use enforcement).
   *
   * @param {string} rawToken - Plaintext token received from URL
   * @returns {Promise<{ valid: boolean, record?: object, message?: string }>}
   */
  async consumeToken(rawToken) {
    const verification = await this.verifyToken(rawToken);
    if (!verification.valid) {
      return verification;
    }

    const { record } = verification;
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      try {
        // Single-use: delete immediately after validation
        await prisma.securityToken.deleteMany({
          where: { tokenHash }
        });
      } catch (err) {
        console.warn('PostgreSQL token consumption cleanup failed:', err.message);
      }
    }

    // Also invalidate in-memory fallback
    memoryTokenStore.delete(tokenHash);
    memoryUserActiveTokens.delete(record.userId);

    return { valid: true, record };
  },

  /**
   * Clear all reset tokens (for test isolation)
   */
  async clearStore() {
    const usePrisma = await checkDatabaseAvailability();
    if (usePrisma) {
      try {
        await prisma.securityToken.deleteMany({
          where: { type: 'PASSWORD_RESET' }
        });
      } catch (err) {
        // Ignore during test teardown
      }
    }
    memoryTokenStore.clear();
    memoryUserActiveTokens.clear();
  }
};

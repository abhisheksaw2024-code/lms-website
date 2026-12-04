import { prisma } from '../config/db.js';
import crypto from 'crypto';

// In-memory fallback store for local development/testing when PostgreSQL is not yet running
const memoryUsers = new Map();
let isPrismaAvailable = null;

/**
 * Checks if the configured PostgreSQL database is reachable via Prisma
 */
async function checkDatabaseAvailability() {
  if (process.env.USE_IN_MEMORY_TESTS === 'true') return false;
  if (isPrismaAvailable === true) return true;

  try {
    // Verify database is reachable AND tables have been migrated
    await prisma.$queryRaw`SELECT 1 FROM "users" LIMIT 1`;
    isPrismaAvailable = true;
    return true;
  } catch (error) {
    // Do NOT cache false permanently — allow retrying on subsequent requests
    isPrismaAvailable = null;
    return false;
  }
}

export const userService = {
  /**
   * Find a user by email (case-insensitive)
   */
  async findByEmail(email) {
    if (!email) return null;
    const normalizedEmail = email.toLowerCase().trim();
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.user.findUnique({
        where: { email: normalizedEmail }
      });
    }

    // Fallback in-memory
    for (const user of memoryUsers.values()) {
      if (user.email.toLowerCase() === normalizedEmail) {
        return user;
      }
    }
    return null;
  },

  /**
   * Find a user by their unique ID
   */
  async findById(id) {
    if (!id) return null;
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.user.findUnique({
        where: { id }
      });
    }

    // Fallback in-memory
    return memoryUsers.get(id) || null;
  },

  /**
   * Create a new user record
   */
  async create({ name, email, passwordHash, role = 'STUDENT', accountStatus = 'ACTIVE', isEmailVerified = true }) {
    const normalizedEmail = email.toLowerCase().trim();
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.user.create({
        data: {
          name,
          email: normalizedEmail,
          passwordHash,
          role,
          accountStatus,
          isEmailVerified: Boolean(isEmailVerified)
        }
      });
    }

    // Fallback in-memory
    const id = crypto.randomUUID();
    const newUser = {
      id,
      name,
      email: normalizedEmail,
      passwordHash,
      role,
      accountStatus,
      isEmailVerified: Boolean(isEmailVerified),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    memoryUsers.set(id, newUser);
    return newUser;
  },

  /**
   * Mark a user's email address as verified
   */
  async setEmailVerified(id) {
    if (!id) return null;
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.user.update({
        where: { id },
        data: { isEmailVerified: true }
      });
    }

    // Fallback in-memory
    const user = memoryUsers.get(id);
    if (user) {
      user.isEmailVerified = true;
      user.updatedAt = new Date();
      return user;
    }
    return null;
  },

  /**
   * Update a user's password hash
   */
  async updatePassword(id, passwordHash) {
    if (!id || !passwordHash) return null;
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.user.update({
        where: { id },
        data: { passwordHash }
      });
    }

    // Fallback in-memory
    const user = memoryUsers.get(id);
    if (user) {
      user.passwordHash = passwordHash;
      user.updatedAt = new Date();
      return user;
    }
    return null;
  },

  /**
   * Delete a user by email — used exclusively by test suites for idempotent fixture setup.
   * Safe no-op if the email does not exist.
   * Refused unconditionally in production to prevent accidental data loss.
   */
  async deleteByEmail(email) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('deleteByEmail() is disabled in production. This method is for test fixture cleanup only.');
    }
    if (!email) return;
    const normalizedEmail = email.toLowerCase().trim();
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      await prisma.user.deleteMany({ where: { email: normalizedEmail } });
      return;
    }

    // Fallback in-memory
    for (const [id, user] of memoryUsers.entries()) {
      if (user.email.toLowerCase() === normalizedEmail) {
        memoryUsers.delete(id);
      }
    }
  },

  /**
   * Clear in-memory store (for automated test isolation)
   */
  clearMemoryStore() {
    memoryUsers.clear();
  }
};

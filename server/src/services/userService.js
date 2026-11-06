import { prisma } from '../config/db.js';
import crypto from 'crypto';

// In-memory fallback store for local development/testing when PostgreSQL is not yet running
const memoryUsers = new Map();
let isPrismaAvailable = null;

/**
 * Checks if the configured PostgreSQL database is reachable via Prisma
 */
async function checkDatabaseAvailability() {
  if (isPrismaAvailable !== null) return isPrismaAvailable;

  try {
    // Quick query probe
    await prisma.$queryRaw`SELECT 1`;
    isPrismaAvailable = true;
  } catch (error) {
    isPrismaAvailable = false;
  }

  return isPrismaAvailable;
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
  async create({ name, email, passwordHash, role = 'STUDENT', accountStatus = 'ACTIVE' }) {
    const normalizedEmail = email.toLowerCase().trim();
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.user.create({
        data: {
          name,
          email: normalizedEmail,
          passwordHash,
          role,
          accountStatus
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
      createdAt: new Date(),
      updatedAt: new Date()
    };

    memoryUsers.set(id, newUser);
    return newUser;
  },

  /**
   * Clear in-memory store (for automated test isolation)
   */
  clearMemoryStore() {
    memoryUsers.clear();
  }
};

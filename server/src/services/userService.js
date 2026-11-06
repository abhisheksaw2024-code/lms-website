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
    // Quick probe query with timeout
    await prisma.$queryRaw`SELECT 1`;
    isPrismaAvailable = true;
    console.log('✅ PostgreSQL connected via Prisma');
  } catch (error) {
    isPrismaAvailable = false;
    console.warn('⚠️  PostgreSQL not reachable at DATABASE_URL. Using development in-memory store.');
    console.warn('💡 To use real PostgreSQL, update DATABASE_URL in server/.env with a valid connection string.');
  }

  return isPrismaAvailable;
}

export const userService = {
  /**
   * Find a user by email (case-insensitive)
   */
  async findByEmail(email) {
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
  async create({ email, passwordHash, fullName, role = 'STUDENT', avatarUrl = null }) {
    const normalizedEmail = email.toLowerCase().trim();
    const usePrisma = await checkDatabaseAvailability();

    if (usePrisma) {
      return await prisma.user.create({
        data: {
          email: normalizedEmail,
          passwordHash,
          fullName,
          role,
          avatarUrl
        }
      });
    }

    // Fallback in-memory
    const id = crypto.randomUUID();
    const newUser = {
      id,
      email: normalizedEmail,
      passwordHash,
      fullName,
      role,
      avatarUrl,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    memoryUsers.set(id, newUser);
    return newUser;
  },

  /**
   * Clear in-memory store (useful for clean test isolation)
   */
  clearMemoryStore() {
    memoryUsers.clear();
  }
};


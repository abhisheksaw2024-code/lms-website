import { prisma } from '../config/db.js';

let cachedAvailable = null;

/**
 * Checks whether PostgreSQL / Prisma is reachable.
 * Caches true once verified; returns false if unreachable so services can fall back safely.
 */
export async function isDatabaseAvailable() {
  if (process.env.USE_IN_MEMORY_TESTS === 'true') return false;
  if (cachedAvailable === true) return true;
  try {
    await prisma.$queryRaw`SELECT 1`;
    cachedAvailable = true;
    return true;
  } catch {
    cachedAvailable = null;
    return false;
  }
}

export function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

import { PrismaClient } from '@prisma/client';

/**
 * Prisma Client singleton pattern for Next.js
 *
 * In development, Next.js hot-reloading can cause multiple Prisma Client
 * instances to be created, leading to connection pool exhaustion.
 * This singleton pattern prevents that by caching the client on globalThis.
 *
 * @see https://www.prisma.io/docs/guides/performance-and-optimization/connection-management#prismaclient-in-long-running-applications
 */

// Type declaration for global prisma client cache
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

/**
 * Prisma Client singleton instance
 *
 * - In development: cached on globalThis to survive hot-reloading
 * - In production: creates a single instance per process
 *
 * @example
 * import { prisma } from '@/lib/db';
 *
 * const users = await prisma.user.findMany();
 */
export const prisma = globalForPrisma.prisma ?? new PrismaClient();

// Cache the client on globalThis in development to prevent multiple instances
if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

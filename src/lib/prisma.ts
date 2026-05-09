import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import pg from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pool: pg.Pool | undefined;
};

const isVercel = Boolean(process.env.VERCEL);

function createPrisma(): PrismaClient {
  const connectionString = process.env.DATABASE_URL ?? "postgresql://localhost:5432/placeholder";
  const pool =
    globalForPrisma.pool ??
    new pg.Pool({
      connectionString,
      max: isVercel ? 1 : 10,
      idleTimeoutMillis: isVercel ? 20000 : 30000,
      connectionTimeoutMillis: isVercel ? 10000 : 5000,
    });
  globalForPrisma.pool = pool;

  const adapter = new PrismaPg(pool);
  return new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrisma();
globalForPrisma.prisma = prisma;

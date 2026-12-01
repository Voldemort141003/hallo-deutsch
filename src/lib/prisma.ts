import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";
import { createLogger } from "@/lib/logger";

const logger = createLogger("service:prisma");

const globalForPrisma = globalThis as unknown as {
  prismaPool: Pool | undefined;
  prismaClient: PrismaClient | undefined;
};

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    const err = new Error(
      "DATABASE_URL is not configured. Set DATABASE_URL in your environment."
    );
    logger.error("Database initialization failed", err);
    throw err;
  }

  const isNewPool = !globalForPrisma.prismaPool;
  const pool =
    globalForPrisma.prismaPool ??
    new Pool({
      connectionString,
    });

  if (isNewPool) {
    pool.on("error", (poolErr) => {
      logger.error("Unexpected PostgreSQL pool error", poolErr);
    });
    logger.debug("PostgreSQL connection pool initialized");
  }

  if (process.env.NODE_ENV !== "production") {
    globalForPrisma.prismaPool = pool;
  }

  const adapter = new PrismaPg(pool);
  return new PrismaClient({ adapter });
}

export function getPrisma(): PrismaClient {
  if (!globalForPrisma.prismaClient) {
    globalForPrisma.prismaClient = createPrismaClient();
  }
  return globalForPrisma.prismaClient;
}

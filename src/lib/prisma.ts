import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

let warnedMissingDatabaseUrl = false;

export function isDatabaseConfigured(): boolean {
  const configured = Boolean(process.env.DATABASE_URL?.trim());
  if (!configured && !warnedMissingDatabaseUrl) {
    warnedMissingDatabaseUrl = true;
    console.warn(
      "[CONFIG WARNING] DATABASE_URL is not set. Copy .env.example to .env.local and configure your database connection for live data."
    );
  }
  return configured;
}

export default prisma;
import { PrismaClient } from "@prisma/client";

const TRANSIENT_DB_CODES = new Set(["P1001", "P1002", "P1017", "P2024"]);

function isTransientDbError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: string; message?: string };
  if (err.code && TRANSIENT_DB_CODES.has(err.code)) return true;
  const msg = String(err.message || "").toLowerCase();
  return (
    msg.includes("can't reach database") ||
    msg.includes("connection closed") ||
    msg.includes("server has closed the connection") ||
    msg.includes("connection reset") ||
    msg.includes("timed out")
  );
}

function createExtendedPrismaClient() {
  const base = new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });

  // Automatically retry once on transient serverless DB cold-start/wake-up errors
  return base.$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          try {
            return await query(args);
          } catch (error) {
            if (isTransientDbError(error)) {
              await new Promise((resolve) => setTimeout(resolve, 600));
              return await query(args);
            }
            throw error;
          }
        },
      },
    },
  });
}

type ExtendedPrismaClient = ReturnType<typeof createExtendedPrismaClient>;

const globalForPrisma = globalThis as unknown as {
  prisma: ExtendedPrismaClient | undefined;
};

const prisma = globalForPrisma.prisma ?? createExtendedPrismaClient();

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

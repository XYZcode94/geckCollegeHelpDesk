import { createHash, randomBytes } from "node:crypto";
import prisma from "@/lib/prisma";

export const VISITOR_COOKIE_NAME = "geck_vid";
export const VISITOR_COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 365; // 1 year
const VISITOR_ID_REGEX = /^[A-Za-z0-9_-]{43}$/; // 32 random bytes in base64url
const BOT_UA_REGEX =
  /(bot|crawl|spider|slurp|mediapartners|facebookexternalhit|bingpreview|lighthouse|gtmetrix|pingdom|uptimerobot|headlesschrome|phantomjs|puppeteer|playwright|curl|wget|python-requests|go-http-client|axios|node-fetch)/i;

const TRANSIENT_CODES = new Set(["P1001", "P1002", "P1017", "P2024", "P2034"]);

export interface UniqueVisitorStats {
  lifetimeUniqueVisitors: number;
  todayUniqueVisitors: number;
  visitDate: string;
  updatedAt: string;
}

export interface VisitorRepository {
  insertVisitorIfMissing(visitorIdHash: string, now: Date): Promise<void>;
  insertDailyVisitIfMissing(visitorIdHash: string, visitDate: string, now: Date): Promise<void>;
  countLifetimeVisitors(): Promise<number>;
  countDailyVisitors(visitDate: string): Promise<number>;
}

export const defaultVisitorRepository: VisitorRepository = {
  async insertVisitorIfMissing(visitorIdHash: string, now: Date) {
    await prisma.siteVisitor.createMany({
      data: [{ visitorIdHash, firstSeenAt: now, createdAt: now }],
      skipDuplicates: true,
    });
  },
  async insertDailyVisitIfMissing(visitorIdHash: string, visitDate: string, now: Date) {
    await prisma.siteDailyVisitor.createMany({
      data: [{ visitorIdHash, visitDate, createdAt: now }],
      skipDuplicates: true,
    });
  },
  async countLifetimeVisitors() {
    return prisma.siteVisitor.count();
  },
  async countDailyVisitors(visitDate: string) {
    return prisma.siteDailyVisitor.count({ where: { visitDate } });
  },
};

const kolkataDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Returns the exact calendar date (YYYY-MM-DD) in Asia/Kolkata timezone.
 * Avoids UTC midnight boundary errors on serverless hosts.
 */
export function getKolkataDateString(date: Date = new Date()): string {
  const parts = kolkataDateFormatter.formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value;
  const month = parts.find((p) => p.type === "month")?.value;
  const day = parts.find((p) => p.type === "day")?.value;
  if (!year || !month || !day) {
    throw new Error("Failed to format Asia/Kolkata date.");
  }
  return `${year}-${month}-${day}`;
}

export function generateVisitorId(): string {
  return randomBytes(32).toString("base64url");
}

export function isValidVisitorId(value: unknown): value is string {
  return typeof value === "string" && VISITOR_ID_REGEX.test(value);
}

/**
 * One-way SHA-256 hash of the anonymous visitor cookie value.
 * The raw cookie value is never stored in the database or written to logs.
 */
export function hashVisitorId(visitorId: string): string {
  return createHash("sha256").update(`geck-vid-v1:${visitorId}`).digest("hex");
}

export function resolveVisitorIdentity(rawCookieValue: string | undefined | null): {
  visitorId: string;
  visitorIdHash: string;
  shouldSetCookie: boolean;
} {
  if (isValidVisitorId(rawCookieValue)) {
    return {
      visitorId: rawCookieValue,
      visitorIdHash: hashVisitorId(rawCookieValue),
      shouldSetCookie: false,
    };
  }
  const freshId = generateVisitorId();
  return {
    visitorId: freshId,
    visitorIdHash: hashVisitorId(freshId),
    shouldSetCookie: true,
  };
}

export function getVisitorCookieOptions(isProduction: boolean = process.env.NODE_ENV === "production") {
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax" as const,
    path: "/",
    maxAge: VISITOR_COOKIE_MAX_AGE_SEC,
  };
}

export function isLikelyAutomatedBot(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return BOT_UA_REGEX.test(userAgent);
}

export function isTransientVisitorDbError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: string; message?: string };
  if (err.code && TRANSIENT_CODES.has(err.code)) return true;
  const msg = String(err.message || "").toLowerCase();
  return (
    msg.includes("can't reach database") ||
    msg.includes("connection closed") ||
    msg.includes("server has closed the connection") ||
    msg.includes("connection reset") ||
    msg.includes("timed out") ||
    msg.includes("deadlock")
  );
}

export async function withBoundedRetry<T>(
  operation: () => Promise<T>,
  options: { maxRetries?: number; baseDelayMs?: number } = {}
): Promise<T> {
  const maxRetries = options.maxRetries ?? 2;
  const baseDelayMs = options.baseDelayMs ?? 120;
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (attempt >= maxRetries || !isTransientVisitorDbError(error)) {
        throw error;
      }
      const jitter = Math.floor(Math.random() * 60);
      const delayMs = baseDelayMs * 2 ** attempt + jitter;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function validateAggregateCount(value: number): number {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new Error("Invalid aggregate visitor count.");
  }
  return value;
}

export async function getUniqueVisitorStats(options: {
  repo?: VisitorRepository;
  now?: Date;
} = {}): Promise<UniqueVisitorStats> {
  const repo = options.repo ?? defaultVisitorRepository;
  const now = options.now ?? new Date();
  const visitDate = getKolkataDateString(now);

  const [lifetimeRaw, todayRaw] = await withBoundedRetry(() =>
    Promise.all([
      repo.countLifetimeVisitors(),
      repo.countDailyVisitors(visitDate),
    ])
  );

  return {
    lifetimeUniqueVisitors: validateAggregateCount(lifetimeRaw),
    todayUniqueVisitors: validateAggregateCount(todayRaw),
    visitDate,
    updatedAt: now.toISOString(),
  };
}

export async function recordUniqueVisit(options: {
  rawCookieValue: string | undefined | null;
  repo?: VisitorRepository;
  now?: Date;
  skipWrite?: boolean;
}): Promise<{
  stats: UniqueVisitorStats;
  visitorId: string;
  shouldSetCookie: boolean;
}> {
  const repo = options.repo ?? defaultVisitorRepository;
  const now = options.now ?? new Date();
  const visitDate = getKolkataDateString(now);
  const identity = resolveVisitorIdentity(options.rawCookieValue);

  if (!options.skipWrite) {
    await withBoundedRetry(async () => {
      await repo.insertVisitorIfMissing(identity.visitorIdHash, now);
      await repo.insertDailyVisitIfMissing(identity.visitorIdHash, visitDate, now);
    });
  }

  const stats = await getUniqueVisitorStats({ repo, now });

  return {
    stats,
    visitorId: identity.visitorId,
    shouldSetCookie: !options.skipWrite && identity.shouldSetCookie,
  };
}

import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export type RateLimitResult = {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number; // Unix timestamp in milliseconds
};

type DurationString = `${number} s` | `${number} m` | `${number} h`;

type LimiterConfig = {
  prefix: string;
  maxRequests: number;
  window: DurationString;
  windowMs: number;
};

export const RATE_LIMIT_CONFIGS = {
  loginIp: {
    prefix: "rl:login:ip",
    maxRequests: 20,
    window: "1 m",
    windowMs: 60_000,
  },
  loginAccount: {
    prefix: "rl:login:acct",
    maxRequests: 10,
    window: "15 m",
    windowMs: 15 * 60_000,
  },
  adminLoginIp: {
    prefix: "rl:admin-login:ip",
    maxRequests: 10,
    window: "15 m",
    windowMs: 15 * 60_000,
  },
  adminLoginAccount: {
    prefix: "rl:admin-login:acct",
    maxRequests: 5,
    window: "15 m",
    windowMs: 15 * 60_000,
  },
  staffLoginIp: {
    prefix: "rl:staff-login:ip",
    maxRequests: 15,
    window: "15 m",
    windowMs: 15 * 60_000,
  },
  staffLoginAccount: {
    prefix: "rl:staff-login:acct",
    maxRequests: 8,
    window: "15 m",
    windowMs: 15 * 60_000,
  },
  otpSendIp: {
    prefix: "rl:otp-send:ip",
    maxRequests: 10,
    window: "15 m",
    windowMs: 15 * 60_000,
  },
  otpSendEmail: {
    prefix: "rl:otp-send:email",
    maxRequests: 3,
    window: "10 m",
    windowMs: 10 * 60_000,
  },
  otpVerifyIp: {
    prefix: "rl:otp-verify:ip",
    maxRequests: 15,
    window: "15 m",
    windowMs: 15 * 60_000,
  },
  otpVerifyEmail: {
    prefix: "rl:otp-verify:email",
    maxRequests: 10,
    window: "15 m",
    windowMs: 15 * 60_000,
  },
  otpSendPhone: {
    prefix: "rl:otp-send:phone",
    maxRequests: 3,
    window: "10 m",
    windowMs: 10 * 60_000,
  },
  otpVerifyPhone: {
    prefix: "rl:otp-verify:phone",
    maxRequests: 10,
    window: "15 m",
    windowMs: 15 * 60_000,
  },
  contactSubmitIp: {
    prefix: "rl:contact:ip",
    maxRequests: 5,
    window: "15 m",
    windowMs: 15 * 60_000,
  },
} as const satisfies Record<string, LimiterConfig>;

export type RateLimitBucket = keyof typeof RATE_LIMIT_CONFIGS;

// Lazy-initialized Upstash Redis + Ratelimit instances (safe at Next.js build time)
let cachedRedis: Redis | null = null;
let warnedMissingRedis = false;
const upstashLimiters = new Map<RateLimitBucket, Ratelimit>();

// In-memory sliding-window fallback for local dev, tests, or transient Redis outages
const globalForRateLimit = globalThis as unknown as {
  __inMemoryRateLimitBuckets?: Map<string, number[]>;
};
const inMemoryBuckets =
  globalForRateLimit.__inMemoryRateLimitBuckets ?? new Map<string, number[]>();
globalForRateLimit.__inMemoryRateLimitBuckets = inMemoryBuckets;

const MAX_FALLBACK_KEYS = 10_000;

function hasUpstashConfig(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
}

function getUpstashLimiter(bucket: RateLimitBucket): Ratelimit | null {
  if (!hasUpstashConfig()) {
    if (process.env.NODE_ENV === "production" && !warnedMissingRedis) {
      warnedMissingRedis = true;
      console.warn(
        "[SECURITY WARNING] UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN are not configured. " +
          "Falling back to per-instance in-memory rate limiting. Configure Upstash Redis for distributed protection."
      );
    }
    return null;
  }

  let limiter = upstashLimiters.get(bucket);
  if (!limiter) {
    if (!cachedRedis) {
      cachedRedis = Redis.fromEnv();
    }
    const config = RATE_LIMIT_CONFIGS[bucket];
    limiter = new Ratelimit({
      redis: cachedRedis,
      limiter: Ratelimit.slidingWindow(config.maxRequests, config.window),
      prefix: config.prefix,
      analytics: false,
      ephemeralCache: new Map(),
    });
    upstashLimiters.set(bucket, limiter);
  }

  return limiter;
}

function checkInMemorySlidingWindow(
  bucket: RateLimitBucket,
  key: string
): RateLimitResult {
  const config = RATE_LIMIT_CONFIGS[bucket];
  const now = Date.now();
  const cutoff = now - config.windowMs;
  const fullKey = `${config.prefix}:${key}`;

  // Prune stale entries occasionally to bound memory usage
  if (inMemoryBuckets.size > MAX_FALLBACK_KEYS) {
    for (const [k, timestamps] of inMemoryBuckets) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        inMemoryBuckets.delete(k);
      } else {
        inMemoryBuckets.set(k, fresh);
      }
    }
  }

  const existing = (inMemoryBuckets.get(fullKey) ?? []).filter(
    (ts) => ts > cutoff
  );

  if (existing.length >= config.maxRequests) {
    inMemoryBuckets.set(fullKey, existing);
    const oldest = existing[0] ?? now;
    return {
      success: false,
      limit: config.maxRequests,
      remaining: 0,
      reset: oldest + config.windowMs,
    };
  }

  existing.push(now);
  inMemoryBuckets.set(fullKey, existing);

  const oldest = existing[0] ?? now;
  return {
    success: true,
    limit: config.maxRequests,
    remaining: Math.max(0, config.maxRequests - existing.length),
    reset: oldest + config.windowMs,
  };
}

export function hashRateLimitKey(raw: string): string {
  return createHash("sha256")
    .update(raw.trim().toLowerCase())
    .digest("hex")
    .slice(0, 32);
}

export function getClientIp(request: Request): string {
  const vercelForwarded = request.headers.get("x-vercel-forwarded-for");
  if (vercelForwarded) {
    const first = vercelForwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;

  return "unknown";
}

export async function enforceRateLimit(
  bucket: RateLimitBucket,
  rawIdentifier: string
): Promise<RateLimitResult> {
  const hashedKey = hashRateLimitKey(rawIdentifier || "unknown");
  const limiter = getUpstashLimiter(bucket);

  if (limiter) {
    try {
      const res = await limiter.limit(hashedKey);
      return {
        success: res.success,
        limit: res.limit,
        remaining: res.remaining,
        reset: res.reset,
      };
    } catch (error) {
      console.error(
        `[RateLimit Error] Upstash call failed for bucket "${bucket}", using in-memory fallback:`,
        error
      );
    }
  }

  return checkInMemorySlidingWindow(bucket, hashedKey);
}

export function rateLimitResponse(
  result: RateLimitResult,
  message: string = "Too many requests. Please wait a moment and try again."
): NextResponse {
  const retryAfterSeconds = Math.max(
    1,
    Math.ceil((result.reset - Date.now()) / 1000)
  );

  return NextResponse.json(
    {
      success: false,
      message,
    },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSeconds),
        "X-RateLimit-Limit": String(result.limit),
        "X-RateLimit-Remaining": String(result.remaining),
        "X-RateLimit-Reset": String(result.reset),
      },
    }
  );
}

export function resetInMemoryRateLimits(): void {
  inMemoryBuckets.clear();
}

import { Redis } from "@upstash/redis";

let cachedClient: Redis | null = null;

export function isRedisConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() &&
      process.env.UPSTASH_REDIS_REST_TOKEN?.trim()
  );
}

/**
 * Returns the shared lazy-initialized Upstash REST Redis client,
 * or null when credentials are absent (e.g. build time, local tests).
 */
export function getRedisClient(): Redis | null {
  if (!isRedisConfigured()) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = Redis.fromEnv();
  }
  return cachedClient;
}

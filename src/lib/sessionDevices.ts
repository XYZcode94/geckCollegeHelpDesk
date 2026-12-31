import prisma from "@/lib/prisma";
import { getRedisClient } from "@/lib/redis";

const SESSION_CACHE_TTL_SEC = 60;
const REVOKED_AFTER_TTL_SEC = 60 * 60 * 24 * 7; // 7 days (matches longest JWT expiry)
const sessionCacheKey = (sid: string) => `sess:active:${sid}`;
const revokedAfterCacheKey = (actorType: SessionActorType, userId: string) =>
  `sess:revoked_after:${actorType}:${userId}`;

export type SessionActorType = "STUDENT" | "STAFF" | "ADMIN";

export interface ParsedDeviceInfo {
  deviceName: string;
  platform: "WEB" | "ANDROID" | "IOS";
  userAgent: string | null;
  ipAddress: string | null;
}

export interface ActiveSessionDTO {
  id: string;
  deviceName: string;
  platform: string;
  ipAddress: string | null;
  createdAt: string;
  lastActiveAt: string;
  isCurrent: boolean;
}

/**
 * Extracts a human-readable device name, platform, and IP from an incoming Request.
 */
export function parseDeviceInfo(request?: Request): ParsedDeviceInfo {
  if (!request) {
    return {
      deviceName: "Web Browser",
      platform: "WEB",
      userAgent: null,
      ipAddress: null,
    };
  }

  const ua = (request.headers.get("user-agent") || "").trim();
  const clientPlatform = (request.headers.get("x-client-platform") || "").toLowerCase().trim();
  const clientDevice = (request.headers.get("x-device-name") || "").trim().slice(0, 80);

  const forwarded = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const ipAddress = (forwarded?.split(",")[0]?.trim() || realIp?.trim() || null)?.slice(0, 64) ?? null;

  let platform: "WEB" | "ANDROID" | "IOS" = "WEB";
  if (clientPlatform === "android" || /okhttp|expo|android/i.test(ua)) {
    platform = "ANDROID";
  } else if (clientPlatform === "ios" || /iphone|ipad|ios/i.test(ua)) {
    platform = "IOS";
  }

  if (clientDevice) {
    return { deviceName: clientDevice, platform, userAgent: ua.slice(0, 240) || null, ipAddress };
  }

  if (clientPlatform === "android") {
    return {
      deviceName: "GECK Android App",
      platform: "ANDROID",
      userAgent: ua.slice(0, 240) || null,
      ipAddress,
    };
  }

  if (clientPlatform === "ios") {
    return {
      deviceName: "GECK iOS App",
      platform: "IOS",
      userAgent: ua.slice(0, 240) || null,
      ipAddress,
    };
  }

  let browser = "Browser";
  if (/edg\//i.test(ua)) browser = "Edge";
  else if (/opr\/|opera/i.test(ua)) browser = "Opera";
  else if (/chrome|crios/i.test(ua)) browser = "Chrome";
  else if (/firefox|fxios/i.test(ua)) browser = "Firefox";
  else if (/safari/i.test(ua)) browser = "Safari";

  let os = "Device";
  if (/windows/i.test(ua)) os = "Windows";
  else if (/macintosh|mac os x/i.test(ua)) os = "macOS";
  else if (/android/i.test(ua)) os = "Android";
  else if (/iphone/i.test(ua)) os = "iPhone";
  else if (/ipad/i.test(ua)) os = "iPad";
  else if (/linux/i.test(ua)) os = "Linux";

  return {
    deviceName: `${browser} on ${os}`,
    platform,
    userAgent: ua.slice(0, 240) || null,
    ipAddress,
  };
}

/**
 * Creates a UserSession record on login. Fails gracefully if the table
 * has not been migrated yet so logins are never blocked.
 */
export async function recordUserSession(
  userId: string,
  actorType: SessionActorType,
  request?: Request
): Promise<string | null> {
  try {
    const info = parseDeviceInfo(request);
    const created = await prisma.userSession.create({
      data: {
        userId,
        actorType,
        deviceName: info.deviceName,
        platform: info.platform,
        userAgent: info.userAgent,
        ipAddress: info.ipAddress,
      },
      select: { id: true },
    });
    return created.id;
  } catch {
    return null;
  }
}

/**
 * Checks whether a session ID is still active (not revoked).
 * Legacy JWTs without `sid` remain valid until naturally expired.
 */
export async function isSessionActive(sid: string | undefined | null): Promise<boolean> {
  if (!sid) return true;
  const redis = getRedisClient();
  if (redis) {
    try {
      const cached = await redis.get<string | number>(sessionCacheKey(sid));
      if (cached === "1" || cached === 1) return true;
      if (cached === "0" || cached === 0) return false;
    } catch {
      // Fall through to PostgreSQL source of truth
    }
  }
  try {
    const row = await prisma.userSession.findUnique({
      where: { id: sid },
      select: { id: true, revokedAt: true, lastActiveAt: true },
    });
    const active = Boolean(row && !row.revokedAt);

    if (redis) {
      try {
        await redis.set(sessionCacheKey(sid), active ? "1" : "0", { ex: SESSION_CACHE_TTL_SEC });
      } catch {
        // Non-fatal: cache write failure never affects auth
      }
    }

    if (!active || !row) return false;

    // Throttle lastActiveAt writes to once per 5 minutes
    if (Date.now() - row.lastActiveAt.getTime() > 5 * 60_000) {
      prisma.userSession
        .update({ where: { id: sid }, data: { lastActiveAt: new Date() } })
        .catch(() => {});
    }
    return true;
  } catch {
    // Do not lock out users if DB table is not migrated yet
    return true;
  }
}

/**
 * Lists all active (non-revoked) devices for a user.
 */
export async function listActiveSessions(
  userId: string,
  actorType: SessionActorType,
  currentSid?: string | null
): Promise<ActiveSessionDTO[]> {
  const rows = await prisma.userSession.findMany({
    where: {
      userId,
      actorType,
      revokedAt: null,
    },
    orderBy: { lastActiveAt: "desc" },
    select: {
      id: true,
      deviceName: true,
      platform: true,
      ipAddress: true,
      createdAt: true,
      lastActiveAt: true,
    },
  });

  return rows.map((row) => ({
    id: row.id,
    deviceName: row.deviceName,
    platform: row.platform,
    ipAddress: row.ipAddress,
    createdAt: row.createdAt.toISOString(),
    lastActiveAt: row.lastActiveAt.toISOString(),
    isCurrent: Boolean(currentSid && row.id === currentSid),
  }));
}

/**
 * Revokes a single device session belonging to this user.
 */
export async function revokeSingleSession(
  sessionId: string,
  userId: string,
  actorType: SessionActorType
): Promise<number> {
  const result = await prisma.userSession.updateMany({
    where: {
      id: sessionId,
      userId,
      actorType,
      revokedAt: null,
    },
    data: { revokedAt: new Date() },
  });
  if (result.count > 0) {
    const redis = getRedisClient();
    if (redis) {
      await redis.set(sessionCacheKey(sessionId), "0", { ex: SESSION_CACHE_TTL_SEC }).catch(() => {});
    }
  }
  return result.count;
}

/**
 * Checks whether a token is still valid for a given user:
 * 1. User-level revocation watermark in Redis (`sess:revoked_after:<actorType>:<userId>`)
 *    immediately invalidates ALL tokens (including legacy tokens without `sid`) issued
 *    before the user clicked "Logout from All Devices".
 * 2. Per-session check (`sess:active:<sid>` in Redis, falling back to PostgreSQL
 *    `userSession.revokedAt`) invalidates individually revoked sessions to the exact ms.
 */
export async function isSessionActiveForUser(params: {
  sid?: string | null;
  userId: string;
  actorType: SessionActorType;
  iatSec?: number;
}): Promise<boolean> {
  const { sid, userId, actorType, iatSec } = params;
  const redis = getRedisClient();

  if (redis && userId && typeof iatSec === "number") {
    try {
      const rawRevokedAfter = await redis.get<string | number>(
        revokedAfterCacheKey(actorType, userId)
      );
      if (rawRevokedAfter !== null && rawRevokedAfter !== undefined) {
        const revokedAfterSec = Number(rawRevokedAfter);
        if (Number.isFinite(revokedAfterSec) && iatSec < revokedAfterSec) {
          return false;
        }
      }
    } catch {
      // Fall through to per-session DB check
    }
  }

  return isSessionActive(sid);
}

/**
 * Revokes ALL active sessions for a user immediately (Logout from All Devices).
 * Writes both a user-level revocation watermark and per-session tombstones in Redis
 * so every serverless instance rejects old tokens immediately without waiting for TTL expiry.
 */
export async function revokeAllUserSessions(
  userId: string,
  actorType: SessionActorType
): Promise<number> {
  const revokedAt = new Date();
  const revokedAfterSec = Math.floor(revokedAt.getTime() / 1000);

  const activeRows = await prisma.userSession
    .findMany({
      where: { userId, actorType, revokedAt: null },
      select: { id: true },
    })
    .catch(() => [] as { id: string }[]);

  const result = await prisma.userSession.updateMany({
    where: {
      userId,
      actorType,
      revokedAt: null,
    },
    data: { revokedAt },
  });

  const redis = getRedisClient();
  if (redis) {
    // Always write the user-level watermark (even if activeRows is empty, kills legacy JWTs!)
    await redis
      .set(revokedAfterCacheKey(actorType, userId), String(revokedAfterSec), {
        ex: REVOKED_AFTER_TTL_SEC,
      })
      .catch(() => {});

    if (activeRows.length > 0) {
      await Promise.all(
        activeRows.map((row) =>
          redis.set(sessionCacheKey(row.id), "0", { ex: SESSION_CACHE_TTL_SEC }).catch(() => {})
        )
      );
    }
  }
  return result.count;
}

import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getRedisClient } from "@/lib/redis";
import { getClientIp } from "@/lib/rateLimit";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const SITEVERIFY_TIMEOUT_MS = 8_000;
const REPLAY_TTL_SEC = 300; // Matches Turnstile token lifetime (5 min)

// Cloudflare official always-pass test secret key (never use in Production)
const CF_TEST_SECRET_KEYS = new Set([
  "1x0000000000000000000000000000000AA",
  "2x0000000000000000000000000000000AA",
  "3x0000000000000000000000000000000AA",
]);

export type TurnstileAction =
  | "student_login"
  | "staff_login"
  | "admin_login"
  | "student_signup"
  | "email_otp_send"
  | "phone_otp_send"
  | "phone_otp_verify"
  | "forgot_password"
  | "reset_password"
  | "contact_submit"
  | "grievance_submit";

export interface TurnstileVerificationResult {
  success: boolean;
  status: number;
  code:
    | "OK"
    | "DISABLED"
    | "MISSING_TOKEN"
    | "INVALID_TOKEN"
    | "TOKEN_EXPIRED_OR_REUSED"
    | "HOSTNAME_MISMATCH"
    | "ACTION_MISMATCH"
    | "SERVICE_UNAVAILABLE"
    | "NOT_CONFIGURED";
  message: string;
}

interface SiteverifyResponse {
  success?: boolean;
  hostname?: string;
  action?: string;
  "error-codes"?: string[];
}

export function isTurnstileEnforced(): boolean {
  const flag = (process.env.TURNSTILE_ENABLED || "").trim().toLowerCase();
  if (flag === "false" || flag === "0" || flag === "off") return false;
  if (flag === "true" || flag === "1" || flag === "on") return true;
  // Safe rollout default: do NOT unexpectedly lock out older Android APKs in Production
  // until TURNSTILE_ENABLED=true is explicitly set.
  if (process.env.VERCEL_ENV === "production") return false;
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim());
}

export function getAllowedTurnstileHostnames(): Set<string> {
  const configured = (process.env.TURNSTILE_ALLOWED_HOSTNAMES || "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);

  const hosts = new Set<string>([
    "geckcollegehelpdesk.vercel.app",
    "localhost",
    "127.0.0.1",
    ...configured,
  ]);

  if (process.env.VERCEL_URL) {
    hosts.add(process.env.VERCEL_URL.trim().toLowerCase());
  }
  if (process.env.SITE_URL) {
    try {
      hosts.add(new URL(process.env.SITE_URL).hostname.toLowerCase());
    } catch {
      // Ignore malformed SITE_URL
    }
  }
  return hosts;
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Verifies a Cloudflare Turnstile token server-side via Siteverify.
 * Also applies optional defense-in-depth replay protection using Upstash Redis
 * to close concurrent duplicate-submission windows across serverless instances.
 */
export async function verifyTurnstileToken(params: {
  token: unknown;
  expectedAction: TurnstileAction;
  remoteIp?: string | null;
  fetchImpl?: typeof fetch;
}): Promise<TurnstileVerificationResult> {
  if (!isTurnstileEnforced()) {
    return { success: true, status: 200, code: "DISABLED", message: "Turnstile disabled." };
  }

  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secretKey) {
    return {
      success: false,
      status: 503,
      code: "NOT_CONFIGURED",
      message: "Security verification is not configured on the server.",
    };
  }

  if (typeof params.token !== "string" || params.token.trim().length === 0) {
    return {
      success: false,
      status: 400,
      code: "MISSING_TOKEN",
      message: "Please complete the security verification before submitting.",
    };
  }

  const token = params.token.trim();
  if (token.length > 2048) {
    return {
      success: false,
      status: 400,
      code: "INVALID_TOKEN",
      message: "Invalid security verification token.",
    };
  }

  const isTestKey = CF_TEST_SECRET_KEYS.has(secretKey);
  const fetcher = params.fetchImpl ?? fetch;

  let outcome: SiteverifyResponse;
  try {
    const body = new URLSearchParams({
      secret: secretKey,
      response: token,
    });
    if (params.remoteIp && params.remoteIp !== "unknown") {
      body.set("remoteip", params.remoteIp);
    }

    const response = await fetcher(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: body.toString(),
      signal: AbortSignal.timeout(SITEVERIFY_TIMEOUT_MS),
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        success: false,
        status: 503,
        code: "SERVICE_UNAVAILABLE",
        message: "Security verification service is temporarily unavailable. Please try again.",
      };
    }

    outcome = (await response.json()) as SiteverifyResponse;
  } catch {
    // Fail closed when Cloudflare Siteverify is unreachable or times out
    return {
      success: false,
      status: 503,
      code: "SERVICE_UNAVAILABLE",
      message: "Could not verify security check. Please check your connection and try again.",
    };
  }

  if (!outcome.success) {
    const codes = outcome["error-codes"] ?? [];
    if (codes.includes("timeout-or-duplicate")) {
      return {
        success: false,
        status: 403,
        code: "TOKEN_EXPIRED_OR_REUSED",
        message: "Security verification expired or was already used. Please verify again.",
      };
    }
    return {
      success: false,
      status: 403,
      code: "INVALID_TOKEN",
      message: "Security verification failed. Please try again.",
    };
  }

  // Validate hostname (skipped only for Cloudflare's official test secret keys which return "example.com")
  if (!isTestKey && outcome.hostname) {
    const allowed = getAllowedTurnstileHostnames();
    if (!allowed.has(outcome.hostname.trim().toLowerCase())) {
      return {
        success: false,
        status: 403,
        code: "HOSTNAME_MISMATCH",
        message: "Security verification origin is not authorized.",
      };
    }
  }

  // Validate expected action when present
  if (!isTestKey && outcome.action && outcome.action !== params.expectedAction) {
    return {
      success: false,
      status: 403,
      code: "ACTION_MISMATCH",
      message: "Security verification does not match this action. Please retry.",
    };
  }

  // Defense-in-depth concurrent replay guard (Siteverify already enforces single-use)
  if (!isTestKey) {
    const redis = getRedisClient();
    if (redis) {
      try {
        const key = `turnstile:used:${hashToken(token)}`;
        const stored = await redis.set(key, "1", { nx: true, ex: REPLAY_TTL_SEC });
        if (stored !== "OK") {
          return {
            success: false,
            status: 403,
            code: "TOKEN_EXPIRED_OR_REUSED",
            message: "Security verification was already used. Please verify again.",
          };
        }
      } catch {
        // Non-fatal: Cloudflare Siteverify remains the authoritative single-use check
      }
    }
  }

  return { success: true, status: 200, code: "OK", message: "Verified." };
}

/**
 * Helper for API route handlers. Returns a NextResponse error if verification fails,
 * or null if the request may proceed.
 */
export async function enforceTurnstile(
  request: Request,
  token: unknown,
  expectedAction: TurnstileAction
): Promise<NextResponse | null> {
  const remoteIp = getClientIp(request);
  const result = await verifyTurnstileToken({
    token,
    expectedAction,
    remoteIp,
  });

  if (result.success) return null;

  return NextResponse.json(
    {
      success: false,
      message: result.message,
      code: result.code,
    },
    { status: result.status }
  );
}

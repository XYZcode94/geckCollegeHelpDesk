import crypto from "node:crypto";
import { SignJWT, jwtVerify } from "jose";

export type PhoneOtpMode = "OPTIONAL" | "REQUIRED";

export interface WhatsAppConfig {
  mode: PhoneOtpMode;
  baseUrl: string;
  apiKey: string;
  sessionId: string;
  configured: boolean;
}

export interface WhatsAppReadinessResult {
  available: boolean;
  mode: PhoneOtpMode;
  status: string;
  reason?: string;
}

export interface PhoneVerificationPolicy {
  mode: PhoneOtpMode;
  phoneProvided: boolean;
  whatsappAvailable: boolean;
  required: boolean;
  canSkip: boolean;
  blocked: boolean;
  fallbackUnverified: boolean;
  message: string;
}

const PHONE_TOKEN_SCOPE = "PHONE_OTP_VERIFIED";
const DEFAULT_READY_TIMEOUT_MS = 4500;
const DEFAULT_SEND_TIMEOUT_MS = 7000;

function getPhoneTokenSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim() || "";
  if (!secret) {
    throw new Error("JWT_SECRET is not configured for phone verification tokens.");
  }
  return new TextEncoder().encode(secret);
}

/**
 * Reads server-side deployment mode. Always defaults safely to OPTIONAL
 * during local development unless explicitly set to REQUIRED.
 */
export function getPhoneOtpMode(
  env: Record<string, string | undefined> = process.env
): PhoneOtpMode {
  const raw = env.PHONE_OTP_MODE?.trim().toUpperCase();
  return raw === "REQUIRED" ? "REQUIRED" : "OPTIONAL";
}

/**
 * Server-only WhatsApp config reader. Never serialize this object to clients.
 */
export function getWhatsAppConfig(
  env: Record<string, string | undefined> = process.env
): WhatsAppConfig {
  const mode = getPhoneOtpMode(env);
  const baseUrl = (env.WHATSAPP_OTP_BASE_URL || "").trim().replace(/\/+$/, "");
  const apiKey = (env.WHATSAPP_OTP_API_KEY || "").trim();
  const sessionId = (env.WHATSAPP_OTP_SESSION_ID || "").trim();
  const configured = Boolean(
    baseUrl &&
      /^https?:\/\//i.test(baseUrl) &&
      sessionId &&
      apiKey
  );

  return { mode, baseUrl, apiKey, sessionId, configured };
}

/**
 * Normalizes an Indian/international phone number to digits-only format (e.g. 919876543210).
 * Rejects invalid characters, too-short, or non-Indian 10-digit numbers starting with 0-5.
 */
export function normalizePhoneNumber(
  raw: unknown
): { valid: true; digits: string; display: string } | { valid: false; message: string } {
  if (raw === undefined || raw === null) {
    return { valid: false, message: "Phone number is required." };
  }
  const str = String(raw).trim();
  if (!str) {
    return { valid: false, message: "Phone number is required." };
  }
  // Allow digits, spaces, hyphens, parentheses, and a single leading '+'
  if (!/^\+?[\d\s\-()]+$/.test(str)) {
    return { valid: false, message: "Phone number may only contain digits and an optional + prefix." };
  }
  const digitsOnly = str.replace(/\D/g, "");

  if (digitsOnly.length === 10) {
    if (!/^[6-9]\d{9}$/.test(digitsOnly)) {
      return { valid: false, message: "Enter a valid 10-digit mobile number." };
    }
    return { valid: true, digits: `91${digitsOnly}`, display: `+91${digitsOnly}` };
  }

  if (digitsOnly.length === 11 && digitsOnly.startsWith("0")) {
    const trimmed = digitsOnly.slice(1);
    if (!/^[6-9]\d{9}$/.test(trimmed)) {
      return { valid: false, message: "Enter a valid 10-digit mobile number." };
    }
    return { valid: true, digits: `91${trimmed}`, display: `+91${trimmed}` };
  }

  if (digitsOnly.length === 12 && digitsOnly.startsWith("91")) {
    const local = digitsOnly.slice(2);
    if (!/^[6-9]\d{9}$/.test(local)) {
      return { valid: false, message: "Enter a valid Indian mobile number (+91)." };
    }
    return { valid: true, digits: digitsOnly, display: `+${digitsOnly}` };
  }

  if (digitsOnly.length >= 11 && digitsOnly.length <= 15) {
    return { valid: true, digits: digitsOnly, display: `+${digitsOnly}` };
  }

  return { valid: false, message: "Mobile number must contain 10 to 15 digits." };
}

/**
 * Namespaced key for OtpVerification.email column so a phone OTP can NEVER
 * collide with or satisfy an email OTP check.
 */
export function phoneOtpKey(normalizedDigits: string): string {
  return `phone:${normalizedDigits.replace(/\D/g, "")}`;
}

export function buildPhoneAuthHeaders(apiKey: string): Record<string, string> {
  return {
    "Content-Type": "application/json",
    "Accept": "application/json",
    "x-api-key": apiKey,
    "Authorization": `Bearer ${apiKey}`,
    // Helps prevent ngrok browser interstitial pages on free tunnels
    "ngrok-skip-browser-warning": "true",
  };
}

function isSessionPayloadReady(payload: unknown): { ready: boolean; status: string } {
  if (!payload || typeof payload !== "object") {
    return { ready: false, status: "INVALID_RESPONSE" };
  }
  const obj = payload as Record<string, unknown>;
  const nested =
    obj.data && typeof obj.data === "object"
      ? (obj.data as Record<string, unknown>)
      : obj.session && typeof obj.session === "object"
        ? (obj.session as Record<string, unknown>)
        : obj;

  if (nested.ready === true || nested.isReady === true || nested.connected === true) {
    return { ready: true, status: "CONNECTED" };
  }

  const rawState = String(
    nested.status ?? nested.state ?? nested.connectionState ?? obj.status ?? ""
  )
    .trim()
    .toUpperCase();

  const readyStates = new Set([
    "CONNECTED",
    "READY",
    "WORKING",
    "OPEN",
    "AUTHENTICATED",
    "ONLINE",
    "ACTIVE",
  ]);
  if (readyStates.has(rawState)) {
    return { ready: true, status: rawState };
  }

  return { ready: false, status: rawState || "DISCONNECTED" };
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
      cache: "no-store",
    });
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Verifies ACTUAL WhatsApp session readiness (not merely an HTTP 200 health endpoint).
 * Supports Baileys-based OpenWA / WAHA session endpoints gracefully.
 */
export async function checkWhatsAppReadiness(options?: {
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}): Promise<WhatsAppReadinessResult> {
  const config = getWhatsAppConfig(options?.env);
  if (!config.configured) {
    return {
      available: false,
      mode: config.mode,
      status: "NOT_CONFIGURED",
      reason: "WhatsApp OTP service is not configured.",
    };
  }

  const doFetch = options?.fetchImpl;
  const timeoutMs = options?.timeoutMs ?? DEFAULT_READY_TIMEOUT_MS;
  const encodedSession = encodeURIComponent(config.sessionId);

  // Check the session resource FIRST: on Baileys-based OpenWA, /api/sessions/:id/status
  // returns WhatsApp Stories/Status updates ({"statuses":[...]}), NOT connection state!
  const candidateUrls = [
    `${config.baseUrl}/api/sessions/${encodedSession}`,
    `${config.baseUrl}/api/sessions/${encodedSession}/status`,
    `${config.baseUrl}/sessions/${encodedSession}/status`,
  ];

  let lastReason = "WhatsApp session is currently unreachable.";
  let lastStatus = "UNREACHABLE";

  for (const url of candidateUrls) {
    try {
      const res = doFetch
        ? await doFetch(url, {
            method: "GET",
            headers: buildPhoneAuthHeaders(config.apiKey),
            cache: "no-store",
          })
        : await fetchWithTimeout(
            url,
            {
              method: "GET",
              headers: buildPhoneAuthHeaders(config.apiKey),
            },
            timeoutMs
          );

      if (res.status === 401 || res.status === 403) {
        return {
          available: false,
          mode: config.mode,
          status: "AUTH_ERROR",
          reason: "WhatsApp service authentication failed.",
        };
      }

      if (res.status === 404) {
        lastStatus = "SESSION_NOT_FOUND";
        lastReason = "Configured WhatsApp session endpoint was not found.";
        continue;
      }

      if (!res.ok) {
        lastStatus = `HTTP_${res.status}`;
        lastReason = "WhatsApp service returned an error response.";
        continue;
      }

      const payload = await res.json().catch(() => null);
      const state = isSessionPayloadReady(payload);
      if (state.ready) {
        return {
          available: true,
          mode: config.mode,
          status: state.status,
        };
      }

      return {
        available: false,
        mode: config.mode,
        status: state.status,
        reason: "WhatsApp session is not connected or ready yet.",
      };
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === "AbortError";
      lastStatus = isTimeout ? "TIMEOUT" : "NETWORK_ERROR";
      lastReason = isTimeout
        ? "WhatsApp service timed out."
        : "WhatsApp service is offline or unreachable.";
    }
  }

  return {
    available: false,
    mode: config.mode,
    status: lastStatus,
    reason: lastReason,
  };
}

/**
 * Pure policy helper enforcing the exact dual-OTP matrix.
 */
export function resolvePhoneVerificationPolicy(params: {
  phoneProvided: boolean;
  whatsappAvailable: boolean;
  mode?: PhoneOtpMode;
}): PhoneVerificationPolicy {
  const mode = params.mode ?? getPhoneOtpMode();
  if (!params.phoneProvided) {
    return {
      mode,
      phoneProvided: false,
      whatsappAvailable: params.whatsappAvailable,
      required: false,
      canSkip: true,
      blocked: false,
      fallbackUnverified: false,
      message: "Email verification is required. Phone number is optional.",
    };
  }

  if (params.whatsappAvailable) {
    return {
      mode,
      phoneProvided: true,
      whatsappAvailable: true,
      required: true,
      canSkip: false,
      blocked: false,
      fallbackUnverified: false,
      message: "WhatsApp OTP verification is required for the provided phone number.",
    };
  }

  if (mode === "REQUIRED") {
    return {
      mode,
      phoneProvided: true,
      whatsappAvailable: false,
      required: true,
      canSkip: false,
      blocked: true,
      fallbackUnverified: false,
      message:
        "WhatsApp verification is currently unavailable, and phone verification is mandatory. Please try again shortly or submit without a phone number if optional.",
    };
  }

  return {
    mode,
    phoneProvided: true,
    whatsappAvailable: false,
    required: false,
    canSkip: true,
    blocked: false,
    fallbackUnverified: true,
    message:
      "WhatsApp verification is temporarily unavailable. You may continue after email verification — your phone number will be saved as Unverified.",
  };
}

/**
 * Sends a 6-digit OTP strictly via the configured WhatsApp session.
 * Never logs API keys or OTP codes. Does not claim success unless confirmed.
 */
export async function sendWhatsAppOTP(
  normalizedDigits: string,
  otp: string,
  contextLabel = "GEC Kishanganj Verification",
  options?: {
    env?: Record<string, string | undefined>;
    fetchImpl?: typeof fetch;
    timeoutMs?: number;
  }
): Promise<{
  success: boolean;
  unavailable?: boolean;
  status: string;
  message: string;
}> {
  const config = getWhatsAppConfig(options?.env);
  if (!config.configured) {
    return {
      success: false,
      unavailable: true,
      status: "NOT_CONFIGURED",
      message: "WhatsApp OTP service is not configured.",
    };
  }

  // Verify session readiness before attempting delivery
  const readiness = await checkWhatsAppReadiness(options);
  if (!readiness.available) {
    return {
      success: false,
      unavailable: true,
      status: readiness.status,
      message: readiness.reason || "WhatsApp session is currently unavailable.",
    };
  }

  const doFetch = options?.fetchImpl;
  const timeoutMs = options?.timeoutMs ?? DEFAULT_SEND_TIMEOUT_MS;
  const encodedSession = encodeURIComponent(config.sessionId);
  const text = `${contextLabel}\n\nYour verification code is: *${otp}*\n\nValid for 10 minutes. Do not share this code with anyone.`;

  // Try OpenWA's canonical endpoint FIRST:
  // POST /api/sessions/:sessionId/messages/send-text with { chatId: "<digits>@c.us", text }
  // followed by WAHA / legacy OpenWA fallbacks strictly scoped to sessionId.
  const candidates: Array<{ url: string; body: Record<string, unknown> }> = [
    {
      url: `${config.baseUrl}/api/sessions/${encodedSession}/messages/send-text`,
      body: {
        chatId: `${normalizedDigits}@c.us`,
        text,
      },
    },
    {
      url: `${config.baseUrl}/api/sendText`,
      body: {
        session: config.sessionId,
        chatId: `${normalizedDigits}@c.us`,
        text,
      },
    },
    {
      url: `${config.baseUrl}/api/sessions/${encodedSession}/messages/send`,
      body: {
        to: normalizedDigits,
        text,
      },
    },
  ];

  let lastMessage = "Unable to deliver WhatsApp OTP right now.";
  let lastStatus = "DELIVERY_FAILED";

  for (const candidate of candidates) {
    try {
      const res = doFetch
        ? await doFetch(candidate.url, {
            method: "POST",
            headers: buildPhoneAuthHeaders(config.apiKey),
            body: JSON.stringify(candidate.body),
            cache: "no-store",
          })
        : await fetchWithTimeout(
            candidate.url,
            {
              method: "POST",
              headers: buildPhoneAuthHeaders(config.apiKey),
              body: JSON.stringify(candidate.body),
            },
            timeoutMs
          );

      if (res.status === 401 || res.status === 403) {
        return {
          success: false,
          unavailable: true,
          status: "AUTH_ERROR",
          message: "WhatsApp service authentication failed.",
        };
      }

      if (res.status === 404) {
        lastStatus = "ENDPOINT_NOT_FOUND";
        continue;
      }

      const payload = (await res.json().catch(() => null)) as Record<string, unknown> | null;

      if (!res.ok) {
        lastStatus = `HTTP_${res.status}`;
        lastMessage =
          (typeof payload?.message === "string" && payload.message) ||
          "WhatsApp service rejected the message request.";
        continue;
      }

      // Confirm explicit JSON + positive delivery signal rather than blindly trusting HTTP 200
      if (!isPositiveWhatsAppDelivery(payload)) {
        const isExplicitRejection =
          payload && (payload.success === false || payload.sent === false || Boolean(payload.error));
        return {
          success: false,
          unavailable: !isExplicitRejection,
          status: isExplicitRejection ? "REJECTED" : "UNCONFIRMED_RESPONSE",
          message:
            (payload && typeof payload.message === "string" && payload.message) ||
            (isExplicitRejection
              ? "WhatsApp message could not be delivered to this number."
              : "WhatsApp service returned an unconfirmed response."),
        };
      }

      return {
        success: true,
        status: "SENT",
        message: "Verification code sent to your WhatsApp.",
      };
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === "AbortError";
      lastStatus = isTimeout ? "TIMEOUT" : "NETWORK_ERROR";
      lastMessage = isTimeout
        ? "WhatsApp service timed out while sending the OTP."
        : "WhatsApp service is offline or unreachable.";
    }
  }

  return {
    success: false,
    unavailable: true,
    status: lastStatus,
    message: lastMessage,
  };
}

export function isPositiveWhatsAppDelivery(payload: unknown): boolean {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return false;
  }
  const obj = payload as Record<string, unknown>;
  if (obj.success === false || obj.sent === false || Boolean(obj.error)) {
    return false;
  }
  if (obj.success === true || obj.sent === true) {
    return true;
  }
  if (typeof obj.id === "string" && obj.id.trim().length > 0) {
    return true;
  }
  if (typeof obj.messageId === "string" && obj.messageId.trim().length > 0) {
    return true;
  }
  if (obj.key && typeof obj.key === "object") {
    const keyObj = obj.key as Record<string, unknown>;
    if (typeof keyObj.id === "string" && keyObj.id.trim().length > 0) {
      return true;
    }
  }
  if (obj.data && typeof obj.data === "object") {
    return isPositiveWhatsAppDelivery(obj.data);
  }
  return false;
}

/**
 * Signs a short-lived, single-use proof token confirming a specific normalized phone number
 * passed WhatsApp OTP verification. Bound by phone + unique jti.
 */
export async function signPhoneVerificationToken(
  normalizedDigits: string,
  verifiedAtIso = new Date().toISOString()
): Promise<string> {
  const jti = crypto.randomUUID();
  return new SignJWT({
    scope: PHONE_TOKEN_SCOPE,
    phone: normalizedDigits,
    verifiedAt: verifiedAtIso,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setJti(jti)
    .setIssuedAt()
    .setExpirationTime("30m")
    .sign(getPhoneTokenSecret());
}

export async function cleanupExpiredPhoneVerificationTokens(
  prismaClient: {
    consumedPhoneVerificationToken: {
      deleteMany: (args: { where: { expiresAt: { lt: Date } } }) => Promise<{ count: number }>;
    };
  },
  now = new Date()
): Promise<number> {
  const result = await prismaClient.consumedPhoneVerificationToken.deleteMany({
    where: { expiresAt: { lt: now } },
  });
  return result.count;
}

/**
 * Verifies a signed phoneVerificationToken matches the exact normalized phone number
 * and carries a unique single-use jti and expiry.
 */
export async function verifyPhoneVerificationToken(
  token: string,
  expectedNormalizedDigits: string
): Promise<
  | { valid: true; verifiedAt: Date; jti: string; expiresAt: Date }
  | { valid: false; message: string }
> {
  try {
    const { payload } = await jwtVerify(token, getPhoneTokenSecret(), {
      algorithms: ["HS256"],
    });
    if (payload.scope !== PHONE_TOKEN_SCOPE) {
      return { valid: false, message: "Invalid phone verification token scope." };
    }
    if (!payload.jti || typeof payload.jti !== "string" || payload.jti.trim().length < 8) {
      return { valid: false, message: "Invalid phone verification token identifier." };
    }
    if (String(payload.phone || "") !== expectedNormalizedDigits) {
      return {
        valid: false,
        message: "Phone number changed after verification. Please verify your new number.",
      };
    }
    if (typeof payload.exp !== "number") {
      return { valid: false, message: "Phone verification token is missing expiry." };
    }
    const verifiedAt =
      typeof payload.verifiedAt === "string" ? new Date(payload.verifiedAt) : new Date();
    if (Number.isNaN(verifiedAt.getTime())) {
      return { valid: false, message: "Invalid phone verification timestamp." };
    }
    return {
      valid: true,
      verifiedAt,
      jti: payload.jti.trim(),
      expiresAt: new Date(payload.exp * 1000),
    };
  } catch {
    return {
      valid: false,
      message: "Phone verification expired. Please request a new WhatsApp OTP.",
    };
  }
}

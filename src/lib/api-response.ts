import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";

export type ApiErrorCode =
  | "BAD_REQUEST"
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "FK_CONFLICT"
  | "RATE_LIMITED"
  | "PAYLOAD_TOO_LARGE"
  | "UNSUPPORTED_MEDIA_TYPE"
  | "UPLOAD_FAILED"
  | "DB_UNAVAILABLE"
  | "SERVICE_UNAVAILABLE"
  | "INTERNAL_ERROR";

export interface ApiErrorPayload {
  success: false;
  code: ApiErrorCode;
  message: string;
  /** Kept for backward compatibility with older callers reading data.error */
  error: string;
  retryable: boolean;
  requestId: string;
  fieldErrors?: Record<string, string>;
}

const SENSITIVE_KEY_RE =
  /pass(word)?|token|secret|auth(orization)?|cookie|otp|pin|credential|api[-_]?key/i;

export function generateRequestId(): string {
  return `req_${randomBytes(6).toString("hex")}`;
}

export function redactSensitive(value: unknown, depth = 0): unknown {
  if (depth > 4 || value === null || value === undefined) return value;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.slice(0, 20).map((item) => redactSensitive(item, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (SENSITIVE_KEY_RE.test(k)) {
        out[k] = "[REDACTED]";
      } else {
        out[k] = redactSensitive(v, depth + 1);
      }
    }
    return out;
  }
  return String(value);
}

export function logApiError(
  context: {
    operation: string;
    endpoint?: string;
    requestId: string;
    code: ApiErrorCode;
    meta?: Record<string, unknown>;
  },
  error: unknown
): void {
  const errObj =
    error instanceof Error
      ? {
          name: error.name,
          message: error.message,
          stack: process.env.NODE_ENV === "production" ? undefined : error.stack,
        }
      : { message: String(error) };

  const entry = {
    level: "error",
    ts: new Date().toISOString(),
    requestId: context.requestId,
    operation: context.operation,
    endpoint: context.endpoint,
    code: context.code,
    error: errObj,
    ...(context.meta ? { meta: redactSensitive(context.meta) } : {}),
  };

  console.error(JSON.stringify(entry));
}

export function apiOk<T extends Record<string, unknown>>(
  data: T,
  options?: { status?: number; message?: string; headers?: HeadersInit }
): NextResponse {
  return NextResponse.json(
    {
      success: true,
      ...(options?.message ? { message: options.message } : {}),
      ...data,
    },
    { status: options?.status ?? 200, headers: options?.headers }
  );
}

export function apiError(options: {
  code: ApiErrorCode;
  message: string;
  status: number;
  retryable?: boolean;
  fieldErrors?: Record<string, string>;
  requestId?: string;
  headers?: HeadersInit;
}): NextResponse<ApiErrorPayload> {
  const requestId = options.requestId ?? generateRequestId();
  const body: ApiErrorPayload = {
    success: false,
    code: options.code,
    message: options.message,
    error: options.message,
    retryable: options.retryable ?? false,
    requestId,
    ...(options.fieldErrors && Object.keys(options.fieldErrors).length > 0
      ? { fieldErrors: options.fieldErrors }
      : {}),
  };

  return NextResponse.json(body, {
    status: options.status,
    headers: options.headers,
  });
}

function getErrorCode(error: unknown): string | null {
  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
  ) {
    return (error as { code: string }).code;
  }
  return null;
}

function extractZodFieldErrors(error: unknown): Record<string, string> | null {
  if (
    !error ||
    typeof error !== "object" ||
    !("issues" in error) ||
    !Array.isArray((error as { issues?: unknown }).issues)
  ) {
    return null;
  }

  const fieldErrors: Record<string, string> = {};
  for (const issue of (error as { issues: { path?: unknown[]; message?: string }[] }).issues) {
    const field =
      Array.isArray(issue.path) && issue.path.length > 0
        ? issue.path.map(String).join(".")
        : "_form";
    if (!fieldErrors[field] && typeof issue.message === "string") {
      fieldErrors[field] = issue.message;
    }
  }
  return Object.keys(fieldErrors).length > 0 ? fieldErrors : null;
}

/**
 * Maps database, validation, and unexpected errors into a safe, consistent API
 * response without exposing internal stack traces, SQL, or credentials.
 */
export function handleApiError(
  error: unknown,
  context: {
    operation: string;
    endpoint?: string;
    fallbackMessage?: string;
    meta?: Record<string, unknown>;
  }
): NextResponse<ApiErrorPayload> {
  const requestId = generateRequestId();
  const prismaCode = getErrorCode(error);

  // Zod validation errors
  const fieldErrors = extractZodFieldErrors(error);
  if (fieldErrors) {
    logApiError(
      { ...context, requestId, code: "VALIDATION_ERROR" },
      error
    );
    return apiError({
      code: "VALIDATION_ERROR",
      message: "Please check the highlighted fields and try again.",
      status: 400,
      fieldErrors,
      retryable: false,
      requestId,
    });
  }

  // Known Prisma errors
  if (prismaCode === "P2002") {
    logApiError({ ...context, requestId, code: "CONFLICT" }, error);
    return apiError({
      code: "CONFLICT",
      message: "A record with these details already exists.",
      status: 409,
      retryable: false,
      requestId,
    });
  }

  if (prismaCode === "P2025") {
    logApiError({ ...context, requestId, code: "NOT_FOUND" }, error);
    return apiError({
      code: "NOT_FOUND",
      message: "The requested record was not found.",
      status: 404,
      retryable: false,
      requestId,
    });
  }

  if (prismaCode === "P2003") {
    logApiError({ ...context, requestId, code: "FK_CONFLICT" }, error);
    return apiError({
      code: "FK_CONFLICT",
      message: "This record is linked to other data and cannot be modified this way.",
      status: 409,
      retryable: false,
      requestId,
    });
  }

  if (
    prismaCode === "P2021" ||
    prismaCode === "P2022" ||
    (prismaCode && /^P10(00|01|02|17|24)$/.test(prismaCode))
  ) {
    logApiError({ ...context, requestId, code: "DB_UNAVAILABLE" }, error);
    return apiError({
      code: "DB_UNAVAILABLE",
      message: "The service is temporarily unavailable. Please try again shortly.",
      status: 503,
      retryable: true,
      requestId,
    });
  }

  // Fallback safe internal server error (never leaks raw error.message)
  logApiError({ ...context, requestId, code: "INTERNAL_ERROR" }, error);
  return apiError({
    code: "INTERNAL_ERROR",
    message:
      context.fallbackMessage ||
      "Something went wrong on our end. Please try again later.",
    status: 500,
    retryable: true,
    requestId,
  });
}

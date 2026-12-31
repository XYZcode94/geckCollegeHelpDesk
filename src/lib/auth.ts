import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { cookies, headers } from "next/headers";
import { isSessionActiveForUser } from "@/lib/sessionDevices";

// ============================================================
// Mobile Bearer Helpers (Additive & Web-Safe)
// ============================================================

export function extractBearerFromHeader(authHeader: string | null | undefined): string | null {
  if (!authHeader || typeof authHeader !== "string") return null;
  const trimmed = authHeader.trim();
  if (!trimmed.toLowerCase().startsWith("bearer ")) return null;
  const token = trimmed.slice(7).trim();
  return token.length > 0 ? token : null;
}

export async function getBearerToken(request?: Request): Promise<string | null> {
  if (request) {
    const direct = extractBearerFromHeader(request.headers.get("authorization"));
    if (direct) return direct;
  }
  try {
    const headerStore = await headers();
    return extractBearerFromHeader(headerStore.get("authorization"));
  } catch {
    return null;
  }
}

export function isMobileBearerRequested(request: Request): boolean {
  const platform = request.headers.get("x-client-platform")?.toLowerCase().trim();
  const mode = request.headers.get("x-auth-mode")?.toLowerCase().trim();
  return platform === "android" || platform === "ios" || platform === "mobile" || mode === "bearer";
}

// ============================================================
// Configuration & Keys
// ============================================================

const ADMIN_COOKIE = "admin_session";
const STUDENT_COOKIE = "student_session";
const STAFF_COOKIE = "staff_session";

const isProduction = process.env.NODE_ENV === "production";

function getKey(secretEnv: string | undefined, envVarName: string): Uint8Array {
  if (!secretEnv || secretEnv.length < 32) {
    throw new Error(`${envVarName} must be configured with at least 32 characters.`);
  }

  return new TextEncoder().encode(secretEnv);
}

function getAdminKey(): Uint8Array {
  return getKey(process.env.ADMIN_SESSION_SECRET, "ADMIN_SESSION_SECRET");
}

function getStudentKey(): Uint8Array {
  return getKey(process.env.STUDENT_SESSION_SECRET, "STUDENT_SESSION_SECRET");
}

function getStaffKey(): Uint8Array {
  return getKey(process.env.STAFF_SESSION_SECRET, "STAFF_SESSION_SECRET");
}

export function getJwtSecret(): Uint8Array {
  return getKey(process.env.JWT_SECRET, "JWT_SECRET");
}

const STRICT_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax" as const,
  path: "/",
};

// ============================================================
// Strict Types
// ============================================================

export type StaffRoleType =
  | "SUPER_ADMIN"
  | "ADMIN"
  | "DEAN"
  | "REGISTRAR"
  | "HOD"
  | "FACULTY"
  | "LAB_ASSISTANT"
  | "HOSTEL_INCHARGE"
  | "WARDEN"
  | "MESS_INCHARGE"
  | "ACCOUNTANT"
  | "ACCOUNTANT_CLERK"
  | "CLERK"
  | "LIBRARIAN"
  | "GUARD"
  | "WEBMASTER"
  | "OTHER"
  | "STAFF";

export type AdminSession = {
  role: "admin";
  adminId?: string;
};

export type StudentSession = {
  role: "student";
  studentId: string;
  id: string; // Alias for studentId
  email: string;
  sid?: string;
};

export type StaffSession = {
  id: string; // Uniform alias for staffId
  staffId: string;
  employeeId: string;
  email: string;
  fullName: string;
  role: StaffRoleType;
  roles?: StaffRoleType[];
  department?: string;
  hostelScope?: string;
  mustChangePassword: boolean;
  sid?: string;
};

// ============================================================
// Type Guards
// ============================================================

function isAdminPayload(payload: JWTPayload): payload is JWTPayload & AdminSession {
  return payload.role === "admin";
}

function isStudentPayload(payload: JWTPayload): payload is JWTPayload & { studentId: string; email: string } {
  return (
    payload.role === "student" &&
    typeof payload.studentId === "string" &&
    payload.studentId.length > 0 &&
    typeof payload.email === "string" &&
    payload.email.length > 0
  );
}

function isStaffPayload(payload: JWTPayload): payload is JWTPayload & {
  staffId: string;
  employeeId: string;
  email: string;
  fullName: string;
  role: string;
  mustChangePassword: boolean;
  department?: string;
  hostelScope?: string;
  roles?: string[];
} {
  return (
    typeof payload.staffId === "string" &&
    typeof payload.employeeId === "string" &&
    typeof payload.email === "string" &&
    typeof payload.role === "string" &&
    typeof payload.mustChangePassword === "boolean"
  );
}

// ============================================================
// ADMIN SESSION LOGIC
// ============================================================

export async function createAdminSession(adminId?: string): Promise<string> {
  const token = await new SignJWT({ role: "admin", adminId: adminId || "SUPER_ADMIN" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getAdminKey());

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, token, {
    ...STRICT_COOKIE_OPTIONS,
    maxAge: 60 * 60 * 24,
  });

  return token;
}

export async function verifyAdminSession(token: string | undefined): Promise<AdminSession | null> {
  if (!token || typeof token !== "string") return null;

  try {
    const { payload } = await jwtVerify(token, getAdminKey(), {
      algorithms: ["HS256"],
    });

    if (!isAdminPayload(payload)) return null;

    return {
      role: "admin",
      adminId: typeof payload.adminId === "string" ? payload.adminId : undefined,
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE)?.value;
    return await verifyAdminSession(token);
  } catch {
    return null;
  }
}

export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, "", {
    ...STRICT_COOKIE_OPTIONS,
    maxAge: 0,
    expires: new Date(0),
  });
  cookieStore.delete(ADMIN_COOKIE);
}

// ============================================================
// STUDENT SESSION LOGIC
// ============================================================

export async function createStudentSession(
  studentId: string,
  email: string,
  sid?: string | null
): Promise<string> {
  if (!studentId || !email) {
    throw new Error("Cannot issue student session without valid credentials.");
  }

  const token = await new SignJWT({
    role: "student",
    studentId,
    email: email.toLowerCase().trim(),
    ...(sid ? { sid } : {}),
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getStudentKey());

  const cookieStore = await cookies();
  cookieStore.set(STUDENT_COOKIE, token, {
    ...STRICT_COOKIE_OPTIONS,
    maxAge: 60 * 60 * 24 * 7,
  });

  return token;
}

export async function verifyStudentSession(token: string | undefined): Promise<StudentSession | null> {
  if (!token || typeof token !== "string") return null;

  try {
    const { payload } = await jwtVerify(token, getStudentKey(), {
      algorithms: ["HS256"],
    });

    if (!isStudentPayload(payload)) return null;

    const sid = typeof payload.sid === "string" ? payload.sid : undefined;
    const iatSec = typeof payload.iat === "number" ? payload.iat : undefined;
    const active = await isSessionActiveForUser({
      sid,
      userId: payload.studentId,
      actorType: "STUDENT",
      iatSec,
    });
    if (!active) {
      return null;
    }

    return {
      role: "student",
      studentId: payload.studentId,
      id: payload.studentId,
      email: payload.email,
      ...(sid ? { sid } : {}),
    };
  } catch {
    return null;
  }
}

export async function getStudentSession(request?: Request): Promise<StudentSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(STUDENT_COOKIE)?.value || (await getBearerToken(request)) || undefined;
    return await verifyStudentSession(token);
  } catch {
    return null;
  }
}

export async function destroyStudentSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(STUDENT_COOKIE, "", {
    ...STRICT_COOKIE_OPTIONS,
    maxAge: 0,
    expires: new Date(0),
  });
  cookieStore.delete(STUDENT_COOKIE);
}

// ============================================================
// STAFF SESSION LOGIC (CENTRALIZED JWT)
// ============================================================

export async function createStaffSession(params: {
  staffId: string;
  employeeId: string;
  email: string;
  fullName: string;
  role: StaffRoleType;
  roles?: StaffRoleType[];
  department?: string;
  hostelScope?: string;
  mustChangePassword: boolean;
  sid?: string | null;
}): Promise<string> {
  const { staffId, employeeId, email, fullName, role, roles, department, hostelScope, mustChangePassword, sid } = params;

  if (!staffId || !employeeId || !email) {
    throw new Error("Cannot issue staff session without valid credentials.");
  }

  const token = await new SignJWT({
    staffId,
    employeeId: employeeId.toUpperCase().trim(),
    email: email.toLowerCase().trim(),
    fullName,
    role,
    roles: roles || [role],
    department,
    hostelScope,
    mustChangePassword,
    ...(sid ? { sid } : {}),
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getStaffKey());

  const cookieStore = await cookies();
  cookieStore.set(STAFF_COOKIE, token, {
    ...STRICT_COOKIE_OPTIONS,
    maxAge: 60 * 60 * 24,
  });

  return token;
}

export async function verifyStaffSession(token: string | undefined): Promise<StaffSession | null> {
  if (!token || typeof token !== "string") return null;

  try {
    const { payload } = await jwtVerify(token, getStaffKey(), {
      algorithms: ["HS256"],
    });

    if (!isStaffPayload(payload)) return null;

    const sid = typeof payload.sid === "string" ? payload.sid : undefined;
    const iatSec = typeof payload.iat === "number" ? payload.iat : undefined;
    const active = await isSessionActiveForUser({
      sid,
      userId: payload.staffId,
      actorType: "STAFF",
      iatSec,
    });
    if (!active) {
      return null;
    }

    return {
      id: payload.staffId,
      staffId: payload.staffId,
      employeeId: payload.employeeId,
      email: payload.email,
      fullName: payload.fullName || "",
      role: payload.role as StaffRoleType,
      roles: Array.isArray(payload.roles) ? (payload.roles as StaffRoleType[]) : [payload.role as StaffRoleType],
      department: payload.department,
      ...(sid ? { sid } : {}),
      hostelScope: payload.hostelScope,
      mustChangePassword: payload.mustChangePassword,
    };
  } catch {
    return null;
  }
}

export async function getStaffSession(request?: Request): Promise<StaffSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(STAFF_COOKIE)?.value || (await getBearerToken(request)) || undefined;
    return await verifyStaffSession(token);
  } catch {
    return null;
  }
}

export type UnifiedAdminSession = {
  id: string;
  employeeId?: string;
  email?: string;
  fullName?: string;
  role: "ADMIN" | "SUPER_ADMIN";
  sid?: string;
};

export async function verifyAdminJwtToken(
  token: string | undefined
): Promise<UnifiedAdminSession | null> {
  if (!token || typeof token !== "string") return null;
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });
    const role = String(payload.role || "").toUpperCase();
    if (role !== "ADMIN" && role !== "SUPER_ADMIN") return null;
    const adminId = typeof payload.id === "string" ? payload.id : String(payload.adminId || "ADMIN");
    const sid = typeof payload.sid === "string" ? payload.sid : undefined;
    const iatSec = typeof payload.iat === "number" ? payload.iat : undefined;
    const active = await isSessionActiveForUser({
      sid,
      userId: adminId,
      actorType: "ADMIN",
      iatSec,
    });
    if (!active) {
      return null;
    }
    return {
      id: adminId,
      employeeId: typeof payload.employeeId === "string" ? payload.employeeId : undefined,
      email: typeof payload.email === "string" ? payload.email : undefined,
      fullName: typeof payload.fullName === "string" ? payload.fullName : undefined,
      role: role as "ADMIN" | "SUPER_ADMIN",
      ...(sid ? { sid } : {}),
    };
  } catch {
    return null;
  }
}

export async function getUnifiedAdminSession(
  request?: Request
): Promise<UnifiedAdminSession | null> {
  try {
    const cookieStore = await cookies();
    const token =
      cookieStore.get(ADMIN_COOKIE)?.value || (await getBearerToken(request)) || undefined;
    return await verifyAdminJwtToken(token);
  } catch {
    return null;
  }
}

export async function destroyStaffSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(STAFF_COOKIE, "", {
    ...STRICT_COOKIE_OPTIONS,
    maxAge: 0,
    expires: new Date(0),
  });
  cookieStore.delete(STAFF_COOKIE);
}
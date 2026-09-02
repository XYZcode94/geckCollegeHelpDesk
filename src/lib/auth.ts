import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { cookies } from "next/headers";

// ============================================================
// Strict Configuration
// ============================================================

const ADMIN_COOKIE = "admin_session";
const STUDENT_COOKIE = "student_session";

const isProduction = process.env.NODE_ENV === "production";

// Fallback is ONLY allowed during local dev. In production, this halts execution immediately.
const ADMIN_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  (!isProduction ? "dev_fallback_admin_secret_key_minimum_32_characters" : "");

const STUDENT_SECRET =
  process.env.STUDENT_SESSION_SECRET ||
  (!isProduction ? "dev_fallback_student_secret_key_minimum_32_characters" : "");

if (!ADMIN_SECRET || !STUDENT_SECRET) {
  throw new Error(
    "FATAL SECURITY ERROR: Session secrets must be defined in your environment variables."
  );
}

const adminKey = new TextEncoder().encode(ADMIN_SECRET);
const studentKey = new TextEncoder().encode(STUDENT_SECRET);

const STRICT_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax" as const,
  path: "/",
};

// ============================================================
// Strict Types
// ============================================================

export type AdminSession = {
  role: "admin";
};

export type StudentSession = {
  role: "student";
  studentId: string;
  email: string;
};

// ============================================================
// Type Guards
// ============================================================

function isAdminPayload(payload: JWTPayload): payload is JWTPayload & AdminSession {
  return payload.role === "admin";
}

function isStudentPayload(payload: JWTPayload): payload is JWTPayload & StudentSession {
  return (
    payload.role === "student" &&
    typeof payload.studentId === "string" &&
    payload.studentId.length > 0 &&
    typeof payload.email === "string" &&
    payload.email.length > 0
  );
}

// ============================================================
// ADMIN SESSION LOGIC
// ============================================================

export async function createAdminSession(): Promise<string> {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(adminKey);

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE, token, {
    ...STRICT_COOKIE_OPTIONS,
    maxAge: 60 * 60 * 24, // 24 hours
  });

  return token;
}

export async function verifyAdminSession(token: string | undefined): Promise<AdminSession | null> {
  if (!token || typeof token !== "string") return null;

  try {
    const { payload } = await jwtVerify(token, adminKey, {
      algorithms: ["HS256"],
    });

    if (!isAdminPayload(payload)) return null;

    return { role: "admin" };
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

export async function createStudentSession(studentId: string, email: string): Promise<string> {
  if (!studentId || !email) {
    throw new Error("Cannot issue student session without valid credentials.");
  }

  const token = await new SignJWT({
    role: "student",
    studentId,
    email: email.toLowerCase().trim(),
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(studentKey);

  const cookieStore = await cookies();
  cookieStore.set(STUDENT_COOKIE, token, {
    ...STRICT_COOKIE_OPTIONS,
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });

  return token;
}

export async function verifyStudentSession(token: string | undefined): Promise<StudentSession | null> {
  if (!token || typeof token !== "string") return null;

  try {
    const { payload } = await jwtVerify(token, studentKey, {
      algorithms: ["HS256"],
    });

    if (!isStudentPayload(payload)) return null;

    return {
      role: "student",
      studentId: payload.studentId,
      email: payload.email,
    };
  } catch {
    return null;
  }
}

export async function getStudentSession(): Promise<StudentSession | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(STUDENT_COOKIE)?.value;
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
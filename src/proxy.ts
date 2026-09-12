import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { verifyStudentSession, verifyStaffSession, type StaffRoleType } from "@/lib/auth";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "college_super_secure_jwt_secret_key_2026"
);

// Role-to-prefix domain map covering the full organizational chart
const ROLE_ROUTE_MAP: Partial<Record<StaffRoleType | "WEBMASTER" | "FACILITY_MANAGER" | "ESTATE_INCHARGE", string>> = {
  ADMIN: "/admin",
  WEBMASTER: "/staff/webmaster/dashboard",
  HOD: "/staff/hod/dashboard",
  FACULTY: "/staff/faculty/dashboard",
  LIBRARIAN: "/staff/librarian/dashboard",
  WARDEN: "/staff/hostel/dashboard",
  HOSTEL_INCHARGE: "/staff/hostel/dashboard",
  MESS_INCHARGE: "/staff/hostel/dashboard",
  LAB_ASSISTANT: "/staff/lab/dashboard",
  REGISTRAR: "/staff/registrar/dashboard",
  DEAN: "/staff/dean/dashboard",
  CLERK: "/staff/registrar/dashboard",
  FACILITY_MANAGER: "/staff/estate/dashboard",
  ESTATE_INCHARGE: "/staff/estate/dashboard",
  ACCOUNTANT: "/staff/accounts/dashboard",
  ACCOUNTANT_CLERK: "/staff/accounts/dashboard",
  GUARD: "/staff/security/dashboard",
  OTHER: "/staff/security/dashboard",
  STAFF: "/staff/dashboard",
};

const studentProtectedRoutes = [
  "/student/profile",
  "/student/grievances",
  "/dashboard",
];

const studentAuthRoutes = [
  "/student/login",
  "/student/signup",
  "/student/forgot-password",
  "/student/reset-password",
];

// MUST be named 'proxy' when residing in proxy.ts
export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // ----------------------------------------------------
  // 1. ADMIN DOMAIN ROUTING (Cryptographically Guarded)
  // ----------------------------------------------------
  if (pathname.startsWith("/admin")) {
    const adminToken = request.cookies.get("admin_session")?.value;
    const isAdminLogin = pathname === "/admin/login";

    let isValidAdmin = false;
    if (adminToken) {
      try {
        const { payload } = await jwtVerify(adminToken, JWT_SECRET);
        if (payload.role === "ADMIN") {
          isValidAdmin = true;
        }
      } catch {
        isValidAdmin = false;
      }
    }

    // Unauthenticated or invalid token accessing private /admin routes
    if (!isValidAdmin && !isAdminLogin) {
      const loginUrl = new URL("/admin/login", request.url);
      const response = NextResponse.redirect(loginUrl);
      if (adminToken) {
        response.cookies.delete("admin_session");
      }
      return response;
    }

    // Authenticated admin trying to visit /admin/login
    if (isValidAdmin && isAdminLogin) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }

    return NextResponse.next();
  }

 // ----------------------------------------------------
  // 2. STAFF DOMAIN ROUTING WITH HIERARCHICAL RBAC
  // ----------------------------------------------------
  if (pathname.startsWith("/staff")) {
    const staffToken = request.cookies.get("staff_session")?.value;
    const isStaffLogin = pathname === "/staff/login";
    const isSetPassword = pathname === "/staff/set-password";
    const isCommonProfile = pathname === "/staff/profile";

    // Allow public access to password recovery pages
    const isStaffRecovery =
      pathname.startsWith("/staff/forgot-password") ||
      pathname.startsWith("/staff/reset-password");

    if (isStaffRecovery) {
      return NextResponse.next();
    }

    const staffSession = await verifyStaffSession(staffToken);

    // Unauthenticated staff accessing private routes
    if (!staffSession && !isStaffLogin) {
      const loginUrl = new URL("/staff/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Authenticated staff attempting to visit /staff/login
    if (staffSession && isStaffLogin) {
      const target = searchParams.get("from");
      const safeTarget =
        target && target.startsWith("/staff") && !target.startsWith("//")
          ? target
          : ROLE_ROUTE_MAP[staffSession.role as keyof typeof ROLE_ROUTE_MAP] || "/staff/dashboard";
      return NextResponse.redirect(new URL(safeTarget, request.url));
    }

    // Force temporary password reset initialization
    if (staffSession?.mustChangePassword && !isSetPassword) {
      return NextResponse.redirect(new URL("/staff/set-password", request.url));
    }

    // Prevent visiting set-password if account already initialized
    if (staffSession && !staffSession.mustChangePassword && isSetPassword) {
      const targetPrefix =
        ROLE_ROUTE_MAP[staffSession.role as keyof typeof ROLE_ROUTE_MAP] || "/staff/dashboard";
      return NextResponse.redirect(new URL(targetPrefix, request.url));
    }

    // Common route (Profile) is accessible to all authenticated staff
    if (isCommonProfile) {
      return NextResponse.next();
    }

    // Role-specific subroute boundary protection
    if (staffSession && !isStaffLogin && !isSetPassword) {
      const userRole = staffSession.role;
      const defaultDashboard =
        ROLE_ROUTE_MAP[userRole as keyof typeof ROLE_ROUTE_MAP] || "/staff/dashboard";

      // Estate & Facilities management boundaries
      if (
        pathname.startsWith("/staff/estate") &&
        !["FACILITY_MANAGER", "ESTATE_INCHARGE", "ADMIN"].includes(userRole)
      ) {
        return NextResponse.redirect(new URL(defaultDashboard, request.url));
      }

      // Webmaster / Portal boundaries
      if (
        pathname.startsWith("/staff/webmaster") &&
        userRole !== "WEBMASTER" &&
        userRole !== "ADMIN"
      ) {
        return NextResponse.redirect(new URL(defaultDashboard, request.url));
      }

      // HOD boundaries
      if (pathname.startsWith("/staff/hod") && userRole !== "HOD" && userRole !== "ADMIN") {
        return NextResponse.redirect(new URL(defaultDashboard, request.url));
      }

      // Faculty boundaries
      if (pathname.startsWith("/staff/faculty") && userRole !== "FACULTY" && userRole !== "ADMIN") {
        return NextResponse.redirect(new URL(defaultDashboard, request.url));
      }

      // Librarian boundaries
      if (
        pathname.startsWith("/staff/librarian") &&
        userRole !== "LIBRARIAN" &&
        userRole !== "ADMIN"
      ) {
        return NextResponse.redirect(new URL(defaultDashboard, request.url));
      }

      // Hostel & Mess boundaries
      if (
        pathname.startsWith("/staff/hostel") &&
        !["WARDEN", "HOSTEL_INCHARGE", "MESS_INCHARGE", "ADMIN"].includes(userRole)
      ) {
        return NextResponse.redirect(new URL(defaultDashboard, request.url));
      }

      // Lab Assistant boundaries
      if (pathname.startsWith("/staff/lab") && userRole !== "LAB_ASSISTANT" && userRole !== "ADMIN") {
        return NextResponse.redirect(new URL(defaultDashboard, request.url));
      }

      // Accounts & Treasury boundaries
      if (
        pathname.startsWith("/staff/accounts") &&
        !["ACCOUNTANT", "ACCOUNTANT_CLERK", "CLERK", "REGISTRAR", "ADMIN"].includes(userRole)
      ) {
        return NextResponse.redirect(new URL(defaultDashboard, request.url));
      }

      // Dean boundaries
      if (pathname.startsWith("/staff/dean") && !["DEAN", "ADMIN"].includes(userRole)) {
        return NextResponse.redirect(new URL(defaultDashboard, request.url));
      }

      // Security, Guard & Gatehouse boundaries
      if (
        pathname.startsWith("/staff/security") &&
        !["GUARD", "OTHER", "STAFF", "REGISTRAR", "ADMIN"].includes(userRole)
      ) {
        return NextResponse.redirect(new URL(defaultDashboard, request.url));
      }

      // Registrar & Clerical boundaries (Deans retain administrative oversight)
      if (
        pathname.startsWith("/staff/registrar") &&
        !["REGISTRAR", "DEAN", "CLERK", "ADMIN"].includes(userRole)
      ) {
        return NextResponse.redirect(new URL(defaultDashboard, request.url));
      }
    }

    return NextResponse.next();
  }

  // ----------------------------------------------------
  // 3. STUDENT DOMAIN ROUTING
  // ----------------------------------------------------
  const isStudentProtected = studentProtectedRoutes.some((route) => pathname.startsWith(route));
  const isStudentAuth = studentAuthRoutes.some((route) => pathname.startsWith(route));

  if (isStudentProtected || isStudentAuth) {
    const token = request.cookies.get("student_session")?.value;
    const session = await verifyStudentSession(token);

    if (isStudentProtected && !session) {
      const loginUrl = new URL("/student/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (isStudentAuth && session) {
      const target = searchParams.get("from");
      const safeTarget =
        target && target.startsWith("/") && !target.startsWith("//")
          ? target
          : "/student/profile";

      return NextResponse.redirect(new URL(safeTarget, request.url));
    }
  }

  return NextResponse.next();
}

// Satisfies both default and named export requirements for Turbopack proxy loader
export default proxy;

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
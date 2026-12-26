import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import {
  getJwtSecret,
  verifyAdminJwtToken,
  verifyStudentSession,
  verifyStaffSession,
  type StaffRoleType,
} from "@/lib/auth";

const ROLE_ROUTE_MAP: Partial<Record<StaffRoleType | "WEBMASTER" | "FACILITY_MANAGER" | "ESTATE_INCHARGE", string>> = {
  SUPER_ADMIN: "/admin",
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

// Helper: attach anti-cache headers to any response to stop browser bfcache
function applyNoCacheHeaders(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // ----------------------------------------------------
  // 1. ADMIN DOMAIN ROUTING
  // ----------------------------------------------------
  if (pathname.startsWith("/admin")) {
    const adminToken = request.cookies.get("admin_session")?.value;
    const isAdminLogin = pathname === "/admin/login";
    const isAdminRecovery =
      pathname === "/admin/forgot-password" ||
      pathname === "/admin/reset-password";

    const adminSession = adminToken ? await verifyAdminJwtToken(adminToken) : null;
    const isValidAdmin = Boolean(adminSession);

    if (!isValidAdmin && !isAdminLogin && !isAdminRecovery) {
      const loginUrl = new URL("/admin/login", request.url);
      const response = NextResponse.redirect(loginUrl);
      if (adminToken) {
        response.cookies.delete("admin_session");
      }
      return applyNoCacheHeaders(response);
    }

    if (isValidAdmin && isAdminLogin) {
      return applyNoCacheHeaders(NextResponse.redirect(new URL("/admin", request.url)));
    }

    return applyNoCacheHeaders(NextResponse.next());
  }

  // ----------------------------------------------------
  // 2. STAFF DOMAIN ROUTING WITH MANDATORY PASSWORD GUARD
  // ----------------------------------------------------
  if (pathname.startsWith("/staff")) {
    const staffToken = request.cookies.get("staff_session")?.value;
    const tempToken = request.cookies.get("staff_temp_token")?.value;

    const isStaffLogin = pathname === "/staff/login";
    const isSetPassword = pathname === "/staff/set-password";
    const isCommonProfile = pathname === "/staff/profile";
    const isCommonApprovals = pathname === "/staff/approvals";

    const isStaffRecovery =
      pathname.startsWith("/staff/forgot-password") ||
      pathname.startsWith("/staff/reset-password");

    // Allow public access to password recovery workflows
    if (isStaffRecovery) {
      return NextResponse.next();
    }

    // Cryptographically verify provisional setup token
    let isValidTempSession = false;
    if (tempToken) {
      try {
        const { payload } = await jwtVerify(tempToken, getJwtSecret());
        if (payload.scope === "PROVISIONAL_PASSWORD_RESET" && payload.staffId) {
          isValidTempSession = true;
        }
      } catch {
        isValidTempSession = false;
      }
    }

    // Verify operational authenticated session
    const staffSession = await verifyStaffSession(staffToken);

    // A. Guard /staff/set-password
    if (isSetPassword) {
      // If user holds no valid setup token and no session flagged for reset, bounce to login
      if (!isValidTempSession && (!staffSession || !staffSession.mustChangePassword)) {
        const loginUrl = new URL("/staff/login", request.url);
        const response = NextResponse.redirect(loginUrl);
        if (tempToken) response.cookies.delete("staff_temp_token");
        return applyNoCacheHeaders(response);
      }
      return applyNoCacheHeaders(NextResponse.next());
    }

    // B. Handle /staff/login
    if (isStaffLogin) {
      // If user has a valid authenticated session
      if (staffSession) {
        if (staffSession.mustChangePassword) {
          return applyNoCacheHeaders(NextResponse.redirect(new URL("/staff/set-password", request.url)));
        }

        const target = searchParams.get("from");
        const safeTarget =
          target && target.startsWith("/staff") && !target.startsWith("//")
            ? target
            : ROLE_ROUTE_MAP[staffSession.role as keyof typeof ROLE_ROUTE_MAP] || "/staff/dashboard";
        return applyNoCacheHeaders(NextResponse.redirect(new URL(safeTarget, request.url)));
      }

      // If user hit "Back" and holds only a temporary token, delete it and present clean login form
      const response = NextResponse.next();
      if (tempToken) {
        response.cookies.delete("staff_temp_token");
      }
      return applyNoCacheHeaders(response);
    }

    // C. Unauthenticated staff attempting to access protected staff areas
    if (!staffSession) {
      const loginUrl = new URL("/staff/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      const response = NextResponse.redirect(loginUrl);
      if (staffToken) {
        response.cookies.delete("staff_session");
      }
      return applyNoCacheHeaders(response);
    }

    // D. Lock accounts with mustChangePassword flag to set-password
    if (staffSession.mustChangePassword) {
      return applyNoCacheHeaders(NextResponse.redirect(new URL("/staff/set-password", request.url)));
    }

    if (isCommonProfile || isCommonApprovals) {
      return applyNoCacheHeaders(NextResponse.next());
    }

    // E. Enforce Role-Based Access Control (RBAC) boundaries
    const userRole = staffSession.role;
    const defaultDashboard =
      ROLE_ROUTE_MAP[userRole as keyof typeof ROLE_ROUTE_MAP] || "/staff/dashboard";

    const isAdminRole = userRole === "ADMIN" || userRole === "SUPER_ADMIN";

    if (
      pathname.startsWith("/staff/estate") &&
      !isAdminRole &&
      !["FACILITY_MANAGER", "ESTATE_INCHARGE"].includes(userRole)
    ) {
      return applyNoCacheHeaders(NextResponse.redirect(new URL(defaultDashboard, request.url)));
    }

    if (
      pathname.startsWith("/staff/webmaster") &&
      userRole !== "WEBMASTER" &&
      !isAdminRole
    ) {
      return applyNoCacheHeaders(NextResponse.redirect(new URL(defaultDashboard, request.url)));
    }

    if (pathname.startsWith("/staff/hod") && userRole !== "HOD" && !isAdminRole) {
      return applyNoCacheHeaders(NextResponse.redirect(new URL(defaultDashboard, request.url)));
    }

    if (pathname.startsWith("/staff/faculty") && userRole !== "FACULTY" && !isAdminRole) {
      return applyNoCacheHeaders(NextResponse.redirect(new URL(defaultDashboard, request.url)));
    }

    if (
      pathname.startsWith("/staff/librarian") &&
      userRole !== "LIBRARIAN" &&
      !isAdminRole
    ) {
      return applyNoCacheHeaders(NextResponse.redirect(new URL(defaultDashboard, request.url)));
    }

    if (
      pathname.startsWith("/staff/hostel") &&
      !isAdminRole &&
      !["WARDEN", "HOSTEL_INCHARGE", "MESS_INCHARGE"].includes(userRole)
    ) {
      return applyNoCacheHeaders(NextResponse.redirect(new URL(defaultDashboard, request.url)));
    }

    if (pathname.startsWith("/staff/lab") && userRole !== "LAB_ASSISTANT" && !isAdminRole) {
      return applyNoCacheHeaders(NextResponse.redirect(new URL(defaultDashboard, request.url)));
    }

    if (
      pathname.startsWith("/staff/accounts") &&
      !isAdminRole &&
      !["ACCOUNTANT", "ACCOUNTANT_CLERK", "CLERK", "REGISTRAR"].includes(userRole)
    ) {
      return applyNoCacheHeaders(NextResponse.redirect(new URL(defaultDashboard, request.url)));
    }

    if (pathname.startsWith("/staff/dean") && userRole !== "DEAN" && !isAdminRole) {
      return applyNoCacheHeaders(NextResponse.redirect(new URL(defaultDashboard, request.url)));
    }

    if (
      pathname.startsWith("/staff/security") &&
      !isAdminRole &&
      !["GUARD", "OTHER", "STAFF", "REGISTRAR"].includes(userRole)
    ) {
      return applyNoCacheHeaders(NextResponse.redirect(new URL(defaultDashboard, request.url)));
    }

    if (
      pathname.startsWith("/staff/registrar") &&
      !isAdminRole &&
      !["REGISTRAR", "DEAN", "CLERK"].includes(userRole)
    ) {
      return applyNoCacheHeaders(NextResponse.redirect(new URL(defaultDashboard, request.url)));
    }

    return applyNoCacheHeaders(NextResponse.next());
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
      return applyNoCacheHeaders(NextResponse.redirect(loginUrl));
    }

    if (isStudentAuth && session) {
      const target = searchParams.get("from");
      const safeTarget =
        target && target.startsWith("/") && !target.startsWith("//")
          ? target
          : "/dashboard";
      return applyNoCacheHeaders(NextResponse.redirect(new URL(safeTarget, request.url)));
    }
  }

  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
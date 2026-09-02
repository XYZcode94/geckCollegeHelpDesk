import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyStudentSession } from "@/lib/auth";

// Student routes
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

// Function MUST be named "middleware" or "default"
export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // ----------------------------------------------------
  // 1. ADMIN DOMAIN ROUTING
  // ----------------------------------------------------
  if (pathname.startsWith("/admin")) {
    const adminSession = request.cookies.get("admin_session")?.value;
    const isAdminLogin = pathname === "/admin/login";

    // Unauthenticated user trying to access admin dashboard
    if (!adminSession && !isAdminLogin) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }

    // Authenticated admin on admin login page
    if (adminSession && isAdminLogin) {
      return NextResponse.redirect(new URL("/admin", request.url));
    }

    return NextResponse.next();
  }

  // ----------------------------------------------------
  // 2. STAFF DOMAIN ROUTING
  // ----------------------------------------------------
  if (pathname.startsWith("/staff")) {
    const staffSession = request.cookies.get("staff_session")?.value;
    const isStaffLogin = pathname === "/staff/login";
    const isSetPassword = pathname === "/staff/set-password";

    // Unauthenticated staff trying to access staff protected routes
    if (!staffSession && !isStaffLogin) {
      return NextResponse.redirect(new URL("/staff/login", request.url));
    }

    // Authenticated staff on login page
    if (staffSession && isStaffLogin) {
      return NextResponse.redirect(new URL("/staff/dashboard", request.url));
    }

    // Check if staff still needs to change temporary password
    if (staffSession && !isSetPassword && !isStaffLogin) {
      try {
        const parsedStaff = JSON.parse(staffSession);
        if (parsedStaff.mustChangePassword) {
          return NextResponse.redirect(new URL("/staff/set-password", request.url));
        }
      } catch {
        // Fallback if session is invalid
      }
    }

    return NextResponse.next();
  }

  // ----------------------------------------------------
  // 3. STUDENT DOMAIN ROUTING
  // ----------------------------------------------------
  const isStudentProtected = studentProtectedRoutes.some((route) =>
    pathname.startsWith(route)
  );
  const isStudentAuth = studentAuthRoutes.some((route) =>
    pathname.startsWith(route)
  );

  if (isStudentProtected || isStudentAuth) {
    const token = request.cookies.get("student_session")?.value;
    const session = await verifyStudentSession(token);

    // SCENARIO A: Unauthenticated student accessing private route
    if (isStudentProtected && !session) {
      const loginUrl = new URL("/student/login", request.url);
      loginUrl.searchParams.set("from", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // SCENARIO B: Authenticated student on login/signup/reset pages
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

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
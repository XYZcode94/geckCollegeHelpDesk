import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  try {
    const cookieStore = await cookies();

    // List of all session cookies used across student, staff, and admin portals
    const portalCookies = ["staff_session", "student_session", "admin_session", "token"];

    for (const cookieName of portalCookies) {
      cookieStore.delete({
        name: cookieName,
        path: "/",
      });
    }

    return NextResponse.json(
      { success: true, message: "Logged out successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
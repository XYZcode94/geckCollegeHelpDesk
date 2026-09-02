import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  try {
    const cookieStore = await cookies();

    const cookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax" as const,
      path: "/",
      expires: new Date(0),
      maxAge: 0,
    };

    // Clear staff cookies
    cookieStore.set("staff_session", "", cookieOptions);
    cookieStore.delete("staff_session");

    // Clear student cookies (if shared logout endpoint)
    cookieStore.set("student_session", "", cookieOptions);
    cookieStore.delete("student_session");

    // Also clear generic token if used
    cookieStore.set("token", "", cookieOptions);
    cookieStore.delete("token");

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
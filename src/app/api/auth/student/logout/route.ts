import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  try {
    const cookieStore = await cookies();

    // 1. Explicitly overwrite the cookie with empty data and force it to expire immediately.
    // The path MUST match the path used when the cookie was created ("/").
    cookieStore.set("student_session", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(0), // Set to January 1, 1970
      maxAge: 0,
    });

    // 2. Call the native Next.js delete method as a fallback
    cookieStore.delete("student_session");

    return NextResponse.json(
      { success: true, message: "Logged out successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Logout API Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error during logout." },
      { status: 500 }
    );
  }
}
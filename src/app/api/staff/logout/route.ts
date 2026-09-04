import { NextResponse } from "next/server";
import { destroyStaffSession } from "@/lib/auth";

export async function POST() {
  try {
    await destroyStaffSession();
    return NextResponse.json({
      success: true,
      message: "Logged out successfully.",
    });
  } catch (error: unknown) {
    console.error("Staff Logout Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal error during logout." },
      { status: 500 }
    );
  }
}
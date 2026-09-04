import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("staff_session")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Unauthorized: Active session missing." },
        { status: 401 }
      );
    }

    const session = await verifyStaffSession(token);

    if (!session || (session.role !== "WEBMASTER" && session.role !== "ADMIN")) {
      return NextResponse.json(
        { success: false, message: "Forbidden: Webmaster authority required." },
        { status: 403 }
      );
    }

    // Concurrent metric counts
    const [resourceCount, clubCount, departmentCount, noticeCount] = await Promise.all([
      prisma.studentResource.count(),
      prisma.campusClub.count(),
      prisma.department.count(),
      prisma.notice.count(),
    ]);

    return NextResponse.json(
      {
        success: true,
        stats: {
          resourceCount,
          clubCount,
          departmentCount,
          noticeCount,
        },
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Webmaster Stats Fetch Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to load portal statistics.";
    return NextResponse.json(
      {
        success: false,
        message: errorMessage,
      },
      { status: 500 }
    );
  }
}
import { NextResponse } from "next/server";
import { getAuthorizedStaff } from "@/lib/authorization";
import prisma from "@/lib/prisma";

const ALLOWED_ROLES = ["WEBMASTER", "ADMIN", "SUPER_ADMIN"];

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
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
    return NextResponse.json(
      {
        success: false,
        message: "Failed to load portal statistics.",
      },
      { status: 500 }
    );
  }
}
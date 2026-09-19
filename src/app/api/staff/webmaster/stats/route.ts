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

    // Concurrent metric counts with resilient model lookups
    const [
      departmentCount,
      facultyCount,
      antiRaggingCount,
      resourceCount,
      clubCount,
      featureCount,
      noticeCount,
    ] = await Promise.all([
      prisma.department.count().catch(() => 0),
      prisma.facultyMember.count().catch(() => 0),
      prisma.antiRaggingMember.count().catch(() => 0),
      prisma.studentResource.count().catch(() => 0),
      prisma.campusClub.count().catch(() => 0),
      prisma.campusFeature.count().catch(() => 0),
      prisma.notice.count().catch(() => 0),
    ]);

    return NextResponse.json(
      {
        success: true,
        stats: {
          departmentCount,
          facultyCount,
          antiRaggingCount,
          resourceCount,
          clubCount,
          featureCount,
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
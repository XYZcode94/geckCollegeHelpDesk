import { NextResponse } from "next/server";
import { getAuthorizedStaff } from "@/lib/authorization";
import { ACADEMIC_FACULTY_ROLES } from "@/lib/directoryRoles";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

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
      staffCount,
      antiRaggingCount,
      resourceCount,
      clubCount,
      featureCount,
      noticeCount,
      pendingVerifications,
    ] = await Promise.all([
      prisma.department.count().catch(() => 0),
      prisma.staff
        .count({ where: { role: { in: [...ACADEMIC_FACULTY_ROLES] } } })
        .catch(() => 0),
      prisma.staff
        .count({ where: { role: { notIn: [...ACADEMIC_FACULTY_ROLES] } } })
        .catch(() => 0),
      prisma.antiRaggingMember.count().catch(() => 0),
      prisma.campusResource.count().catch(() => 0),
      prisma.campusClub.count().catch(() => 0),
      prisma.campusFeature.count().catch(() => 0),
      prisma.notice.count().catch(() => 0),
      Promise.all([
        prisma.student
          .count({ where: { verificationStatus: { in: ["PENDING", "NEEDS_CORRECTION"] } } })
          .catch(() => 0),
        prisma.staff
          .count({ where: { verificationStatus: { in: ["PENDING", "NEEDS_CORRECTION"] } } })
          .catch(() => 0),
      ]).then(([st, sf]) => st + sf),
    ]);

    return NextResponse.json(
      {
        success: true,
        stats: {
          departmentCount,
          facultyCount,
          staffCount,
          antiRaggingCount,
          resourceCount,
          clubCount,
          featureCount,
          noticeCount,
          pendingVerifications,
        },
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      }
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
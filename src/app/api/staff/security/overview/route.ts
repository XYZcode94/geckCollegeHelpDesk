import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowed = ["GUARD", "OTHER", "STAFF", "REGISTRAR", "DEAN", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowed.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      activeVisitorsCount,
      todayTotalEntries,
      openIncidentsCount,
      recentVisitors,
      recentIncidents,
    ] = await Promise.all([
      prisma.visitorLog.count({ where: { status: "INSIDE" } }),
      prisma.visitorLog.count({ where: { entryTime: { gte: today } } }),
      prisma.securityIncident.count({ where: { status: { in: ["OPEN", "INVESTIGATING"] } } }),
      prisma.visitorLog.findMany({
        orderBy: { entryTime: "desc" },
        take: 6,
      }),
      prisma.securityIncident.findMany({
        include: {
          reportedBy: { select: { fullName: true, designation: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        metrics: {
          activeVisitorsCount,
          todayTotalEntries,
          openIncidentsCount,
        },
        recentVisitors,
        recentIncidents,
      },
    });
  } catch (error) {
    console.error("Security Overview API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || (auth.session.role !== "LAB_ASSISTANT" && auth.session.role !== "ADMIN")) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const staff = await prisma.staff.findUnique({
      where: { id: auth.session.staffId },
      include: { primaryDepartment: true },
    });

    if (!staff) {
      return NextResponse.json({ success: false, message: "Staff record not found." }, { status: 404 });
    }

    const deptName = staff.primaryDepartment?.name || staff.department || "Engineering";

    // 1. Fetch relevant lab facilities from CampusStatus
    const labFacilities = await prisma.campusStatus.findMany({
      where: {
        OR: [
          { facilityName: { contains: "Lab", mode: "insensitive" } },
          { facilityName: { contains: "Workshop", mode: "insensitive" } },
          { facilityId: { contains: "lab", mode: "insensitive" } },
          { currentDetail: { contains: deptName, mode: "insensitive" } },
        ],
      },
      orderBy: { facilityName: "asc" },
    });

    // 2. Fetch lab-related complaints (assigned directly or tagged with FACILITY/Lab)
    const [pendingCount, resolvedCount, recentTickets] = await Promise.all([
      prisma.grievanceTicket.count({
        where: {
          OR: [
            { assignedTo: auth.session.staffId },
            {
              category: "FACILITY",
              OR: [
                { subcategory: { contains: "Lab", mode: "insensitive" } },
                { description: { contains: "Lab", mode: "insensitive" } },
                { description: { contains: "Equipment", mode: "insensitive" } },
              ],
            },
          ],
          status: { in: ["PENDING", "IN_PROGRESS"] },
        },
      }),
      prisma.grievanceTicket.count({
        where: {
          OR: [
            { assignedTo: auth.session.staffId },
            {
              category: "FACILITY",
              OR: [
                { subcategory: { contains: "Lab", mode: "insensitive" } },
                { description: { contains: "Lab", mode: "insensitive" } },
                { description: { contains: "Equipment", mode: "insensitive" } },
              ],
            },
          ],
          status: "RESOLVED",
        },
      }),
      prisma.grievanceTicket.findMany({
        where: {
          OR: [
            { assignedTo: auth.session.staffId },
            {
              category: "FACILITY",
              OR: [
                { subcategory: { contains: "Lab", mode: "insensitive" } },
                { description: { contains: "Lab", mode: "insensitive" } },
                { description: { contains: "Equipment", mode: "insensitive" } },
              ],
            },
          ],
        },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        staff: {
          fullName: staff.fullName,
          employeeId: staff.employeeId,
          department: deptName,
          designation: staff.designation,
        },
        metrics: {
          totalLabsMonitored: labFacilities.length,
          pendingTicketsCount: pendingCount,
          resolvedTicketsCount: resolvedCount,
        },
        facilities: labFacilities,
        recentTickets,
      },
    });
  } catch (error) {
    console.error("Lab Overview API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { GrievanceStatus } from "@prisma/client";

const ALLOWED_ROLES = ["LAB_ASSISTANT", "ADMIN", "SUPER_ADMIN"];

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const staffId = auth.session.staffId || auth.session.id;

    const staff = await prisma.staff.findUnique({
      where: { id: staffId },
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

    // 2. Fetch lab-related complaints
    const [pendingCount, resolvedCount, recentTickets] = await Promise.all([
      prisma.grievanceTicket.count({
        where: {
          OR: [
            { assignedTo: staffId },
            {
              category: "FACILITY",
              OR: [
                { subcategory: { contains: "Lab", mode: "insensitive" } },
                { description: { contains: "Lab", mode: "insensitive" } },
                { description: { contains: "Equipment", mode: "insensitive" } },
              ],
            },
          ],
          status: { in: [GrievanceStatus.PENDING, GrievanceStatus.IN_PROGRESS] },
        },
      }),
      prisma.grievanceTicket.count({
        where: {
          OR: [
            { assignedTo: staffId },
            {
              category: "FACILITY",
              OR: [
                { subcategory: { contains: "Lab", mode: "insensitive" } },
                { description: { contains: "Lab", mode: "insensitive" } },
                { description: { contains: "Equipment", mode: "insensitive" } },
              ],
            },
          ],
          status: GrievanceStatus.RESOLVED,
        },
      }),
      prisma.grievanceTicket.findMany({
        where: {
          OR: [
            { assignedTo: staffId },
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
        include: {
          history: {
            orderBy: { createdAt: "desc" },
            take: 3,
          },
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
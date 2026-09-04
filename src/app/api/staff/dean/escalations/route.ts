import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["DEAN", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "ALL";

    const where: any = {
      category: { in: ["ACADEMIC", "FACULTY", "ADMINISTRATIVE"] },
    };

    if (status !== "ALL") {
      where.status = status;
    }

    const tickets = await prisma.grievanceTicket.findMany({
      where,
      include: {
        assignedStaff: {
          select: {
            fullName: true,
            designation: true,
            role: true,
          },
        },
      },
      orderBy: [{ urgency: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ success: true, data: tickets });
  } catch (error) {
    console.error("Dean Escalations GET Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["DEAN", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { ticketId, status, adminRemarks, reassignStaffId } = body;

    if (!ticketId || !status) {
      return NextResponse.json({ success: false, message: "Ticket ID and status are required." }, { status: 400 });
    }

    const data: any = {
      status,
      adminRemarks: adminRemarks !== undefined ? adminRemarks : undefined,
    };

    if (reassignStaffId !== undefined) {
      data.assignedTo = reassignStaffId || null;
    }

    const updated = await prisma.grievanceTicket.update({
      where: { id: ticketId },
      data,
    });

    return NextResponse.json({
      success: true,
      message: "Dean directive executed successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Dean Escalations PATCH Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
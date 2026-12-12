import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const staffId = auth?.session?.staffId || auth?.session?.id || null;

    if (!staffId) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const assignedTickets = await prisma.grievanceTicket.findMany({
      where: {
        assignedTo: staffId,
      },
      orderBy: { createdAt: "desc" },
      include: {
        student: {
          select: {
            fullName: true,
            rollNo: true,
            email: true,
            department: true,
            gender: true,
            hostelName: true,
          },
        },
        history: {
          orderBy: { createdAt: "desc" },
          take: 5,
        },
      },
    });

    return NextResponse.json({
      success: true,
      tickets: assignedTickets,
      count: assignedTickets.length,
    });
  } catch (error) {
    console.error("Staff grievances retrieval error:", error);
    return NextResponse.json(
      { success: false, message: "Server error fetching grievances." },
      { status: 500 }
    );
  }
}
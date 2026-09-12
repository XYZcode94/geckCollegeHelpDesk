import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { cookies } from "next/headers";
import { verifyStaffSession } from "@/lib/auth";

export async function GET() {
  try {
    let staffId: string | null = null;

    const auth = await getAuthorizedStaff();
    if (auth && auth.session) {
      staffId = auth.session.staffId || auth.session.id;
    } else {
      // Fallback for legacy session cookies
      const cookieStore = await cookies();
      const token = cookieStore.get("staff_session")?.value;
      const session = await verifyStaffSession(token);
      if (session?.staffId) {
        staffId = session.staffId;
      }
    }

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
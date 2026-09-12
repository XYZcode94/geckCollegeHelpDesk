import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { verifyStudentSession } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("student_session")?.value;
    const session = await verifyStudentSession(token);

    if (!session || !session.studentId) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status")?.toUpperCase() || "ALL";

    const where: any = {
      studentId: session.studentId,
    };

    if (statusFilter !== "ALL") {
      where.status = statusFilter;
    }

    const tickets = await prisma.grievanceTicket.findMany({
      where,
      include: {
        assignedStaff: {
          select: {
            fullName: true,
            designation: true,
            email: true,
            role: true,
          },
        },
        history: {
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      success: true,
      data: tickets.map((t) => ({
        ...t,
        createdAt: t.createdAt.toISOString(),
        updatedAt: t.updatedAt.toISOString(),
        history: t.history.map((h) => ({
          ...h,
          createdAt: h.createdAt.toISOString(),
        })),
      })),
    });
  } catch (error) {
    console.error("Student Grievances List Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
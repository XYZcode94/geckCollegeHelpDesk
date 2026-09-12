import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyStudentSession } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ticketNumber = searchParams.get("ticketNumber");
    const rollNumber = searchParams.get("rollNumber");

    // 1. Single Ticket Public Lookup (Sanitized View)
    if (ticketNumber) {
      const ticket = await prisma.grievanceTicket.findUnique({
        where: { ticketNumber: ticketNumber.trim().toUpperCase() },
        select: {
          id: true,
          ticketNumber: true,
          studentName: true,
          rollNumber: true,
          category: true,
          subcategory: true,
          context: true,
          urgency: true,
          description: true,
          status: true,
          adminRemarks: true,
          createdAt: true,
          history: {
            select: {
              actorRole: true,
              fromStatus: true,
              toStatus: true,
              remarks: true,
              createdAt: true,
            },
            orderBy: { createdAt: "asc" },
          },
        },
      });

      if (!ticket) {
        return NextResponse.json(
          { success: false, message: "Ticket not found." },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, tickets: [ticket] });
    }

    // 2. Roll Number Batch Lookup (Must be Authenticated as Owner)
    if (rollNumber) {
      const cookieStore = await cookies();
      const token = cookieStore.get("student_session")?.value;
      const session = await verifyStudentSession(token);

      if (!session || !session.email) {
        return NextResponse.json(
          { 
            success: false, 
            message: "Authentication required to query all tickets for a Roll Number." 
          },
          { status: 401 }
        );
      }

      // Verify that the authenticated session owns this roll number
      const student = await prisma.student.findUnique({
        where: { email: session.email as string },
        select: { rollNo: true },
      });

      if (!student || student.rollNo.toUpperCase() !== rollNumber.trim().toUpperCase()) {
        return NextResponse.json(
          { 
            success: false, 
            message: "Forbidden: You can only query your own tickets by Roll Number." 
          },
          { status: 403 }
        );
      }

      const tickets = await prisma.grievanceTicket.findMany({
        where: {
          rollNumber: {
            equals: rollNumber.trim().toUpperCase(),
            mode: "insensitive",
          },
        },
        select: {
          id: true,
          ticketNumber: true,
          studentName: true,
          rollNumber: true,
          category: true,
          subcategory: true,
          context: true,
          urgency: true,
          description: true,
          status: true,
          adminRemarks: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({ success: true, tickets });
    }

    return NextResponse.json(
      {
        success: false,
        message: "Please provide a valid ticketNumber or rollNumber.",
      },
      { status: 400 }
    );
  } catch (error) {
    console.error("Grievance Track Error:", error);
    return NextResponse.json(
      { success: false, message: "Error fetching ticket status." },
      { status: 500 }
    );
  }
}
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyStudentSession } from "@/lib/auth";

// Generate a random 8-character alphanumeric ticket number
const generateTicketNumber = () => {
  return "TKT-" + Math.random().toString(36).substring(2, 8).toUpperCase();
};

export async function POST(request: Request) {
  try {
    // 1. Authenticate the student via HTTP-only cookie
    const cookieStore = await cookies();
    const token = cookieStore.get("student_session")?.value;
    const session = await verifyStudentSession(token);

    if (!session || !session.email || session.role !== "student") {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    // 2. Parse the request body
    const body = await request.json();
    const { context, description, category } = body;

    if (!context || !description) {
      return NextResponse.json(
        { success: false, message: "Context and description are required." },
        { status: 400 }
      );
    }

    // 3. Fetch verified student details from DB
    const student = await prisma.student.findUnique({
      where: { email: session.email },
      select: { fullName: true, rollNo: true, email: true },
    });

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student record not found." },
        { status: 404 }
      );
    }

    // 4. Create the Grievance Ticket
    const ticket = await prisma.grievanceTicket.create({
      data: {
        ticketNumber: generateTicketNumber(),
        studentEmail: student.email,
        studentName: student.fullName,
        category: category || "General",
        rollNumber: student.rollNo,
        context,
        description,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Grievance submitted successfully.",
        ticketNumber: ticket.ticketNumber,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Grievance API Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to submit grievance." },
      { status: 500 }
    );
  }
}
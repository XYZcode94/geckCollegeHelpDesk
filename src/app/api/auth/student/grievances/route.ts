import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { cookies } from "next/headers";
import { verifyStudentSession } from "@/lib/auth";

const prisma = new PrismaClient();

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
    const { context, description } = body;

    if (!context || !description) {
      return NextResponse.json(
        { success: false, message: "Context and description are required." },
        { status: 400 }
      );
    }

    // 3. Get the student's roll number to attach to the ticket
    const student = await prisma.student.findUnique({
      where: { email: session.email as string },
      select: { rollNo: true, email: true },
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
        rollNumber: student.rollNo,
        context: context,
        description: description,
        status: "PENDING", // Default status for new tickets
      },
    });

    return NextResponse.json(
      { 
        success: true, 
        message: "Grievance submitted successfully.",
        ticketNumber: ticket.ticketNumber
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Grievance API Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to submit grievance." },
      { status: 500 }
    );
  }
}
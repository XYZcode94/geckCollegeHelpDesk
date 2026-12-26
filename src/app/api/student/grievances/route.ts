import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import crypto from "crypto";
import { getStudentSession } from "@/lib/auth";
import { resolveGrievanceRecipient } from "@/lib/routingEngine";

// Unique ticket identifier generator
const generateTicketNumber = () => {
  const uniqueSuffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `TKT-${uniqueSuffix}`;
};

export async function POST(request: Request) {
  try {
    // 1. Authenticate using HTTP-only cookie or Bearer session
    const session = await getStudentSession(request);

    if (!session || !session.email) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    // 2. Fetch full authenticated student record needed by the Routing Engine
    const student = await prisma.student.findUnique({
      where: { email: session.email as string },
      select: {
        id: true,
        fullName: true,
        rollNo: true,
        email: true,
        gender: true,
        department: true,
        residenceType: true,
        hostelName: true,
        verificationStatus: true,
        verificationNote: true,
      },
    });

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student record not found." },
        { status: 404 }
      );
    }

    if (student.verificationStatus !== "APPROVED") {
      const message =
        student.verificationStatus === "NEEDS_CORRECTION"
          ? `Your account requires correction before submitting grievances. ${student.verificationNote ? `Note: ${student.verificationNote}` : "Please update your official details in Profile."}`
          : "Your account is pending verification by the Webmaster or assigned staff. You can submit grievances once approved.";
      return NextResponse.json(
        { success: false, message, code: "VERIFICATION_REQUIRED", verificationStatus: student.verificationStatus },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { category, subcategory, clubName, urgency, description, context } = body;

    if (!category || !description?.trim()) {
      return NextResponse.json(
        { success: false, message: "Category and description are required." },
        { status: 400 }
      );
    }

    // 3. Automated Authority Resolution (Zero-trust from client)
    const routingResult = await resolveGrievanceRecipient(student, {
      category,
      subcategory,
      clubName,
    });

    const normalizedUrgency = (() => {
      const u = String(urgency || "MEDIUM").trim().toUpperCase();
      return ["LOW", "MEDIUM", "HIGH", "CRITICAL"].includes(u) ? u : "MEDIUM";
    })() as "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

    // 4. Create the ticket with server-computed assignments
    const ticket = await prisma.grievanceTicket.create({
      data: {
        ticketNumber: generateTicketNumber(),
        studentId: student.id,
        studentName: student.fullName,
        studentEmail: student.email,
        rollNumber: student.rollNo,
        context:
          context ||
          `${student.department} | ${
            student.residenceType === "HOSTELLER"
              ? student.hostelName || "Hostel"
              : "Day Scholar"
          }`,
        category: category.trim().toUpperCase(),
        subcategory: subcategory?.trim() || null,
        clubName: clubName?.trim() || null,
        urgency: normalizedUrgency,
        description: description.trim(),
        assignedTo: routingResult.assignedStaffId,
        routingTag: routingResult.routingTag,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Grievance submitted and routed successfully.",
        ticket,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Grievance POST Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || "Failed to submit grievance.",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const session = await getStudentSession(request);

    if (!session || !session.email) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    // Fetch all tickets belonging to this specific student, ordered by newest first
    const tickets = await prisma.grievanceTicket.findMany({
      where: { studentEmail: session.email as string },
      include: {
        assignedStaff: {
          select: {
            fullName: true,
            designation: true,
            email: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, tickets }, { status: 200 });
  } catch (error) {
    console.error("Grievance GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch grievances." },
      { status: 500 }
    );
  }
}
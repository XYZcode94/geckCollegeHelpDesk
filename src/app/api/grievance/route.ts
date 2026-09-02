import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import crypto from "crypto";
import { cookies } from "next/headers";
import { verifyStudentSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { category, urgency, description, context } = body;

    if (!description || !description.trim()) {
      return NextResponse.json(
        { success: false, message: "Description is required." },
        { status: 400 }
      );
    }

    // 1. Authenticate student via HTTP-only cookie session
    const cookieStore = await cookies();
    const token = cookieStore.get("student_session")?.value;
    const session = await verifyStudentSession(token);

    let studentRecord = null;

    if (session?.studentId) {
      studentRecord = await prisma.student.findUnique({
        where: { id: session.studentId },
        select: {
          id: true,
          fullName: true,
          rollNo: true,
          email: true,
          gender: true,
          residenceType: true,
          hostelName: true,
        },
      });
    }

    // Fallback lookup via request body if session token is absent
    if (!studentRecord && (body.studentEmail || body.rollNumber)) {
      studentRecord = await prisma.student.findFirst({
        where: {
          OR: [
            body.studentEmail
              ? { email: String(body.studentEmail).trim().toLowerCase() }
              : {},
            body.rollNumber
              ? { rollNo: String(body.rollNumber).trim().toUpperCase() }
              : {},
          ],
        },
        select: {
          id: true,
          fullName: true,
          rollNo: true,
          email: true,
          gender: true,
          residenceType: true,
          hostelName: true,
        },
      });
    }

    if (!studentRecord) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const selectedCategory = category?.trim() || "General";
    let assignedStaffId: string | null = null;

    // 2. Automated Gender-Based Routing for Hostel Grievances
    if (selectedCategory.toLowerCase() === "hostel") {
      // Legacy check: If account has no gender, reject explicitly rather than guessing
      if (!studentRecord.gender) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Your profile is missing gender information required for hostel routing. Please update your profile first.",
          },
          { status: 422 }
        );
      }

      if (studentRecord.residenceType !== "HOSTELLER") {
        return NextResponse.json(
          {
            success: false,
            message:
              "Only students registered as Hostel Inmates can submit hostel grievances.",
          },
          { status: 400 }
        );
      }

      const targetPrefix =
        studentRecord.gender === "MALE" ? "Boys Hostel" : "Girls Hostel";

      let warden = null;

      // First check for specific hostel warden (e.g., "Boys Hostel 1 Warden")
      if (studentRecord.hostelName) {
        warden = await prisma.staff.findFirst({
          where: {
            status: "ACTIVE",
            designation: {
              contains: `${studentRecord.hostelName} Warden`,
              mode: "insensitive",
            },
          },
          select: { id: true },
        });
      }

      // Fallback to generic warden (e.g., "Boys Hostel Warden")
      if (!warden) {
        warden = await prisma.staff.findFirst({
          where: {
            status: "ACTIVE",
            designation: {
              contains: `${targetPrefix} Warden`,
              mode: "insensitive",
            },
          },
          select: { id: true },
        });
      }

      assignedStaffId = warden?.id || null;
    }

    // 3. Generate unique ticket identifier: GRV-2026-XXXX
    const uniqueSuffix = crypto.randomBytes(3).toString("hex").toUpperCase();
    const ticketNumber = `GRV-2026-${uniqueSuffix}`;

    // 4. Save grievance with tamper-proof student attributes
    const newTicket = await prisma.grievanceTicket.create({
      data: {
        ticketNumber,
        studentId: studentRecord.id,
        studentName: studentRecord.fullName,
        rollNumber: studentRecord.rollNo,
        studentEmail: studentRecord.email,
        context:
          context ||
          (selectedCategory.toLowerCase() === "hostel"
            ? studentRecord.hostelName || "Hostel Facility"
            : "General Campus Services"),
        category: selectedCategory,
        urgency: urgency || "Medium",
        description: description.trim(),
        assignedTo: assignedStaffId,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      {
        success: true,
        ticketNumber: newTicket.ticketNumber,
        message: "Grievance submitted and routed successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Grievance Creation Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to submit grievance." },
      { status: 500 }
    );
  }
}
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyStudentSession } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    // 1. Securely identify the student via HTTP-only cookie
    const cookieStore = await cookies();
    const token = cookieStore.get("student_session")?.value;
    const session = await verifyStudentSession(token);

    if (!session || !session.email || session.role !== "student") {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    // 2. Fetch the student profile
    const student = await prisma.student.findUnique({
      where: { email: session.email as string },
      select: {
        id: true,
        fullName: true,
        regNo: true,
        rollNo: true,
        email: true,
        phone: true,
        profileImage: true,
        department: true,
        branch: true,
        admissionType: true,
        admissionYear: true,
        currentSemester: true,
        academicYear: true,
        residenceType: true,
        hostelName: true,
        roomNumber: true,
        currentAddress: true,
        permanentAddress: true,
        guardianName: true,
        guardianPhone: true,
        bloodGroup: true,
        medicalIssues: true,
        emergencyContact: true,
      },
    });

    if (!student) {
      return NextResponse.json({ success: false, message: "Student record not found." }, { status: 404 });
    }

    // 3. Fetch their recent grievances
    const recentComplaints = await prisma.grievanceTicket.findMany({
      where: { studentEmail: student.email },
      orderBy: { createdAt: "desc" },
      take: 3,
    });

    const totalComplaints = await prisma.grievanceTicket.count({
      where: { studentEmail: student.email },
    });

    return NextResponse.json({
      success: true,
      student,
      recentComplaints,
      totalComplaints,
    });
  } catch (error: any) {
    console.error("Profile Fetch API Error:", error);
    return NextResponse.json({ success: false, message: "Failed to fetch student profile" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("student_session")?.value;
    const session = await verifyStudentSession(token);

    if (!session || !session.email) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const {
      id, profileImage, phone, residenceType, hostelName, roomNumber,
      currentAddress, permanentAddress, guardianName, guardianPhone,
      bloodGroup, medicalIssues, emergencyContact,
    } = body;

    // Ensure the student is only updating their own profile
    if (id !== session.studentId) {
      return NextResponse.json({ success: false, message: "Forbidden." }, { status: 403 });
    }

    const updated = await prisma.student.update({
      where: { id },
      data: {
        ...(profileImage !== undefined && { profileImage }),
        ...(phone !== undefined && { phone }),
        ...(residenceType !== undefined && { residenceType }),
        ...(residenceType === "DAY_SCHOLAR" ? { hostelName: null, roomNumber: null } : {
          ...(hostelName !== undefined && { hostelName }),
          ...(roomNumber !== undefined && { roomNumber }),
        }),
        ...(currentAddress !== undefined && { currentAddress }),
        ...(permanentAddress !== undefined && { permanentAddress }),
        ...(guardianName !== undefined && { guardianName }),
        ...(guardianPhone !== undefined && { guardianPhone }),
        ...(bloodGroup !== undefined && { bloodGroup }),
        ...(medicalIssues !== undefined && { medicalIssues }),
        ...(emergencyContact !== undefined && { emergencyContact }),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile details updated successfully.",
      student: updated,
    });
  } catch (error: any) {
    console.error("Profile Update API Error:", error);
    return NextResponse.json({ success: false, message: "Failed to update profile" }, { status: 500 });
  }
}
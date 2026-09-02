import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyStudentSession } from "@/lib/auth";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("student_session")?.value;
    const session = await verifyStudentSession(token);

    if (!session || !session.email || session.role !== "student") {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const student = await prisma.student.findUnique({
      where: { id: session.studentId },
      select: {
        id: true,
        fullName: true,
        regNo: true,
        rollNo: true,
        email: true,
        phone: true,
        gender: true, // Selected for immutable profile view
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
      return NextResponse.json(
        { success: false, message: "Student record not found." },
        { status: 404 }
      );
    }

    const [recentComplaints, totalComplaints] = await Promise.all([
      prisma.grievanceTicket.findMany({
        where: { studentEmail: student.email },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      prisma.grievanceTicket.count({
        where: { studentEmail: student.email },
      }),
    ]);

    return NextResponse.json({
      success: true,
      student,
      recentComplaints,
      totalComplaints,
    });
  } catch (error) {
    console.error("Profile Fetch API Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch student profile." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("student_session")?.value;
    const session = await verifyStudentSession(token);

    if (!session || !session.email || session.role !== "student") {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const {
      phone,
      profileImage,
      roomNumber,
      currentAddress,
      permanentAddress,
      guardianName,
      guardianPhone,
      bloodGroup,
      medicalIssues,
      emergencyContact,
    } = body;

    // Notice: gender, residenceType, and hostelName are strictly excluded from mutation.
    const updated = await prisma.student.update({
      where: { id: session.studentId },
      data: {
        ...(profileImage !== undefined && { profileImage }),
        ...(phone !== undefined && { phone: phone?.trim() || null }),
        ...(roomNumber !== undefined && { roomNumber: roomNumber?.trim() || null }),
        ...(currentAddress !== undefined && { currentAddress: currentAddress?.trim() || null }),
        ...(permanentAddress !== undefined && { permanentAddress: permanentAddress?.trim() || null }),
        ...(guardianName !== undefined && { guardianName: guardianName?.trim() || null }),
        ...(guardianPhone !== undefined && { guardianPhone: guardianPhone?.trim() || null }),
        ...(bloodGroup !== undefined && { bloodGroup: bloodGroup?.trim() || null }),
        ...(medicalIssues !== undefined && { medicalIssues: medicalIssues?.trim() || null }),
        ...(emergencyContact !== undefined && { emergencyContact: emergencyContact?.trim() || null }),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile details updated successfully.",
      student: updated,
    });
  } catch (error) {
    console.error("Profile Update API Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update profile." },
      { status: 500 }
    );
  }
}
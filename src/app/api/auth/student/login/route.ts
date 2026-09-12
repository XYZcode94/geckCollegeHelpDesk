import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { createStudentSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { identifier, password } = body;

    if (!identifier?.trim() || !password) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter your Registration Number, Roll Number, or Email and password.",
        },
        { status: 400 }
      );
    }

    const cleanIdentifier = identifier.trim();

    const student = await prisma.student.findFirst({
      where: {
        OR: [
          { regNo: cleanIdentifier.toUpperCase() },
          { rollNo: cleanIdentifier.toUpperCase() },
          { email: cleanIdentifier.toLowerCase() },
        ],
      },
    });

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials." },
        { status: 401 }
      );
    }

    // Account status guard: Enforce ACTIVE status
    if (student.status !== "ACTIVE") {
      return NextResponse.json(
        {
          success: false,
          message: "This student account is currently inactive or suspended. Please contact the Registrar.",
        },
        { status: 403 }
      );
    }

    const passwordValid = await bcrypt.compare(password, student.passwordHash);
    if (!passwordValid) {
      return NextResponse.json(
        { success: false, message: "Invalid credentials." },
        { status: 401 }
      );
    }

    await createStudentSession(student.id, student.email);

    return NextResponse.json(
      {
        success: true,
        message: "Login successful.",
        student: {
          id: student.id,
          fullName: student.fullName,
          regNo: student.regNo,
          rollNo: student.rollNo,
          email: student.email,
          department: student.department,
          currentSemester: student.currentSemester,
          residenceType: student.residenceType,
          hostelName: student.hostelName,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Student Login Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to login at this time.",
      },
      { status: 500 }
    );
  }
}
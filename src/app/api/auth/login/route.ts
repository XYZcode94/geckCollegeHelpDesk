import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { createStudentSession } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { identifier, password } = body;

    if (!identifier || !password) {
      return NextResponse.json({ success: false, message: "Please provide credentials." }, { status: 400 });
    }

    const cleanId = identifier.trim();

    // 1. Find Student by Reg No, Roll No, OR Email
    const student = await prisma.student.findFirst({
      where: {
        OR: [
          { regNo: cleanId.toUpperCase() },
          { rollNo: cleanId.toUpperCase() },
          { email: cleanId.toLowerCase() },
        ],
      },
    });

    if (!student) {
      return NextResponse.json({ success: false, message: "Invalid credentials." }, { status: 401 });
    }

    // 2. Verify Password
    const isPasswordValid = await bcrypt.compare(password, student.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json({ success: false, message: "Invalid credentials." }, { status: 401 });
    }

    // 3. Create Secure HTTP-Only Cookie Session
    await createStudentSession(student.id, student.email);

    // 4. Return safe student details (NO password hash)
    return NextResponse.json({
      success: true,
      message: "Login successful.",
      student: {
        id: student.id,
        fullName: student.fullName,
        regNo: student.regNo,
        rollNo: student.rollNo,
        email: student.email,
        profileImage: student.profileImage,
      },
    });

  } catch (error) {
    console.error("Login API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
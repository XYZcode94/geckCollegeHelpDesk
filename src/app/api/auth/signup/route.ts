import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      regNo, rollNo, fullName, email, phone, department, branch,
      admissionType, admissionYear, currentSemester, academicYear,
      residenceType, hostelName, roomNumber, currentAddress, permanentAddress,
      guardianName, guardianPhone, bloodGroup, medicalIssues, emergencyContact, password
    } = body;

    // 1. Mandatory Field Validation
    if (!fullName || !regNo || !rollNo || !email || !department || !password) {
      return NextResponse.json({ success: false, message: "Please fill out all mandatory fields." }, { status: 400 });
    }

    // 2. Check for Duplicates (Reg No, Roll No, or Email)
    const cleanReg = regNo.trim().toUpperCase();
    const cleanRoll = rollNo.trim().toUpperCase();
    const cleanEmail = email.trim().toLowerCase();

    const existingStudent = await prisma.student.findFirst({
      where: {
        OR: [{ regNo: cleanReg }, { rollNo: cleanRoll }, { email: cleanEmail }],
      },
    });

    if (existingStudent) {
      return NextResponse.json(
        { success: false, message: "An account with this Registration Number, Roll Number, or Email already exists." },
        { status: 409 }
      );
    }

    // 3. Hash Password
    const passwordHash = await bcrypt.hash(password, 12);

    // 4. Save to Database
    const student = await prisma.student.create({
      data: {
        regNo: cleanReg,
        rollNo: cleanRoll,
        fullName: fullName.trim(),
        email: cleanEmail,
        phone: phone ? phone.trim() : null,
        passwordHash,
        department,
        branch: branch || department,
        admissionType: admissionType === "LATERAL_ENTRY" ? "LATERAL_ENTRY" : "REGULAR",
        admissionYear: parseInt(admissionYear) || new Date().getFullYear(),
        currentSemester: parseInt(currentSemester) || (admissionType === "LATERAL_ENTRY" ? 3 : 1),
        academicYear: academicYear || "2024-2028",
        residenceType: residenceType === "HOSTELLER" ? "HOSTELLER" : "DAY_SCHOLAR",
        hostelName: residenceType === "HOSTELLER" ? hostelName : null,
        roomNumber: residenceType === "HOSTELLER" ? roomNumber : null,
        currentAddress: currentAddress?.trim(),
        permanentAddress: permanentAddress?.trim(),
        guardianName: guardianName?.trim(),
        guardianPhone: guardianPhone?.trim(),
        bloodGroup: bloodGroup,
        medicalIssues: medicalIssues?.trim(),
        emergencyContact: emergencyContact?.trim(),
      },
    });

    return NextResponse.json(
      { success: true, message: "Registration successful. You can now log in." },
      { status: 201 }
    );

  } catch (error: any) {
    console.error("Signup API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
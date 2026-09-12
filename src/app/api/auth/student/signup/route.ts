import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { verifyOTP } from "@/lib/otpUtils";
import { getEligibleSemester, AdmissionType } from "@/lib/academicRules";
import { sendWelcomeEmail } from "@/lib/emailUtils";

const PATTERNS = {
  name: /^[a-zA-Z\s.]{2,60}$/,
  regNo: /^\d{8,16}$/,
  rollNo: /^[a-zA-Z0-9\-\/]{4,15}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^\+?[0-9]{10,13}$/,
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      regNo,
      rollNo,
      fullName,
      email,
      phone,
      gender,
      department,
      branch,
      admissionType,
      admissionYear,
      academicYear,
      residenceType,
      hostelName,
      roomNumber,
      currentAddress,
      permanentAddress,
      guardianName,
      guardianPhone,
      bloodGroup,
      medicalIssues,
      emergencyContact,
      password,
      otp,
    } = body;

    if (
      !fullName ||
      !regNo ||
      !rollNo ||
      !email ||
      !gender ||
      !department ||
      !password ||
      !otp
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please fill in all required fields including Gender and verification OTP.",
        },
        { status: 400 }
      );
    }

    const cleanFullName = String(fullName).trim();
    const cleanRegNo = String(regNo).trim().toUpperCase();
    const cleanRollNo = String(rollNo).trim().toUpperCase();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanOtp = String(otp).trim();

    // 1. Enforce OTP Verification across all signup routes
    const otpResult = verifyOTP(cleanEmail, cleanOtp);
    if (!otpResult.success) {
      return NextResponse.json(
        { success: false, message: otpResult.message },
        { status: 400 }
      );
    }

    // 2. Gender validation
    const normalizedGender = String(gender).trim().toUpperCase();
    if (normalizedGender !== "MALE" && normalizedGender !== "FEMALE") {
      return NextResponse.json(
        {
          success: false,
          message: "Gender must be selected as either Male or Female.",
        },
        { status: 400 }
      );
    }

    if (!PATTERNS.name.test(cleanFullName)) {
      return NextResponse.json(
        { success: false, message: "Full name must contain only letters, spaces, and periods (2-60 chars)." },
        { status: 400 }
      );
    }

    if (!PATTERNS.regNo.test(cleanRegNo)) {
      return NextResponse.json(
        { success: false, message: "Registration Number must contain 8 to 16 digits." },
        { status: 400 }
      );
    }

    if (!PATTERNS.rollNo.test(cleanRollNo)) {
      return NextResponse.json(
        { success: false, message: "Roll Number must contain 4 to 15 valid characters." },
        { status: 400 }
      );
    }

    if (!PATTERNS.email.test(cleanEmail)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { success: false, message: "Password must contain at least 8 characters." },
        { status: 400 }
      );
    }

    // 3. Duplicate checks
    const existingStudent = await prisma.student.findFirst({
      where: {
        OR: [
          { regNo: cleanRegNo },
          { rollNo: cleanRollNo },
          { email: cleanEmail },
        ],
      },
    });

    if (existingStudent) {
      const duplicateField =
        existingStudent.regNo === cleanRegNo
          ? "Registration Number"
          : existingStudent.rollNo === cleanRollNo
          ? "Roll Number"
          : "Email Address";

      return NextResponse.json(
        {
          success: false,
          message: `A student account already exists with this ${duplicateField}.`,
        },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const parsedAdmissionYear = Number.parseInt(String(admissionYear), 10);
    const finalAdmissionYear = Number.isNaN(parsedAdmissionYear)
      ? new Date().getFullYear()
      : parsedAdmissionYear;

    const finalAdmissionType: AdmissionType =
      admissionType === "LATERAL_ENTRY" ? "LATERAL_ENTRY" : "REGULAR";

    const finalSemester = getEligibleSemester(
      String(finalAdmissionYear),
      finalAdmissionType
    );

    const finalResidenceType =
      residenceType === "HOSTELLER" ? "HOSTELLER" : "DAY_SCHOLAR";

    let finalHostelName: string | null = null;
    if (finalResidenceType === "HOSTELLER") {
      const cleanHostel = hostelName ? String(hostelName).trim() : "";
      if (!cleanHostel) {
        return NextResponse.json(
          {
            success: false,
            message: `Please select your allotted ${normalizedGender === "MALE" ? "Boys" : "Girls"} hostel.`,
          },
          { status: 400 }
        );
      }

      if (normalizedGender === "MALE" && cleanHostel.toLowerCase().includes("girl")) {
        return NextResponse.json(
          { success: false, message: "Male students cannot be registered to a Girls Hostel." },
          { status: 400 }
        );
      }

      if (normalizedGender === "FEMALE" && cleanHostel.toLowerCase().includes("boy")) {
        return NextResponse.json(
          { success: false, message: "Female students cannot be registered to a Boys Hostel." },
          { status: 400 }
        );
      }

      finalHostelName = cleanHostel;
    }

    const duration = finalAdmissionType === "LATERAL_ENTRY" ? 3 : 4;
    const finalAcademicYear =
      academicYear?.trim() || `${finalAdmissionYear}-${finalAdmissionYear + duration}`;

    const student = await prisma.student.create({
      data: {
        regNo: cleanRegNo,
        rollNo: cleanRollNo,
        fullName: cleanFullName,
        email: cleanEmail,
        phone: phone ? String(phone).trim() : null,
        gender: normalizedGender as "MALE" | "FEMALE",
        passwordHash,
        status: "ACTIVE",

        department: String(department).trim(),
        branch: branch ? String(branch).trim() : String(department).trim(),

        admissionType: finalAdmissionType,
        admissionYear: finalAdmissionYear,
        currentSemester: finalSemester,
        academicYear: finalAcademicYear,

        residenceType: finalResidenceType,
        hostelName: finalResidenceType === "HOSTELLER" ? finalHostelName : null,
        roomNumber: finalResidenceType === "HOSTELLER" && roomNumber ? String(roomNumber).trim() : null,

        currentAddress: currentAddress ? String(currentAddress).trim() : null,
        permanentAddress: permanentAddress ? String(permanentAddress).trim() : null,
        guardianName: guardianName ? String(guardianName).trim() : null,
        guardianPhone: guardianPhone ? String(guardianPhone).trim() : null,
        bloodGroup: bloodGroup ? String(bloodGroup).trim() : null,
        medicalIssues: medicalIssues ? String(medicalIssues).trim() : null,
        emergencyContact: emergencyContact ? String(emergencyContact).trim() : null,
      },
      select: {
        id: true,
        fullName: true,
        regNo: true,
        rollNo: true,
        email: true,
        department: true,
        currentSemester: true,
        gender: true,
        hostelName: true,
      },
    });

    sendWelcomeEmail({
      email: student.email,
      fullName: student.fullName,
      regNo: student.regNo,
      rollNo: student.rollNo,
      department: student.department,
      currentSemester: student.currentSemester,
    }).catch((err) => console.error("Welcome Email Dispatch Failed:", err));

    return NextResponse.json(
      {
        success: true,
        message: "Student account registered successfully. You can now login.",
        student,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Student Signup Error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to create student account." },
      { status: 500 }
    );
  }
}
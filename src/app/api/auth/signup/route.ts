import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { verifyOTP } from "@/lib/otpUtils";
import { getEligibleSemester, AdmissionType } from "@/lib/academicRules";
import { sendWelcomeEmail } from "@/lib/emailUtils";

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

    // 1. Mandatory Field Validation
    if (!fullName || !regNo || !rollNo || !email || !gender || !department || !password || !otp) {
      return NextResponse.json(
        { success: false, message: "Please fill out all mandatory fields including Gender and verification OTP." },
        { status: 400 }
      );
    }

    const cleanReg = String(regNo).trim().toUpperCase();
    const cleanRoll = String(rollNo).trim().toUpperCase();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanOtp = String(otp).trim();

    // 2. Enforce OTP Verification
    const otpResult = verifyOTP(cleanEmail, cleanOtp);
    if (!otpResult.success) {
      return NextResponse.json(
        { success: false, message: otpResult.message },
        { status: 400 }
      );
    }

    // 3. Gender Normalization
    const normalizedGender = String(gender).trim().toUpperCase();
    if (normalizedGender !== "MALE" && normalizedGender !== "FEMALE") {
      return NextResponse.json(
        { success: false, message: "Gender must be specified as either Male or Female." },
        { status: 400 }
      );
    }

    // 4. Duplicate Check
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

    // 5. Academic Matrix Alignment
    const finalAdmissionType: AdmissionType =
      admissionType === "LATERAL_ENTRY" ? "LATERAL_ENTRY" : "REGULAR";

    const parsedAdmissionYear = Number.parseInt(String(admissionYear), 10);
    const finalAdmissionYear = Number.isNaN(parsedAdmissionYear)
      ? new Date().getFullYear()
      : parsedAdmissionYear;

    const expectedSemester = getEligibleSemester(
      String(finalAdmissionYear),
      finalAdmissionType
    );

    const finalResidenceType =
      residenceType === "HOSTELLER" ? "HOSTELLER" : "DAY_SCHOLAR";

    // 6. Hostel Validation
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

    // 7. Hash Password
    const passwordHash = await bcrypt.hash(password, 12);
    const duration = finalAdmissionType === "LATERAL_ENTRY" ? 3 : 4;
    const finalAcademicYear =
      academicYear?.trim() || `${finalAdmissionYear}-${finalAdmissionYear + duration}`;

    // 8. Create Student Record
    const student = await prisma.student.create({
      data: {
        regNo: cleanReg,
        rollNo: cleanRoll,
        fullName: String(fullName).trim(),
        email: cleanEmail,
        phone: phone ? String(phone).trim() : null,
        gender: normalizedGender as "MALE" | "FEMALE",
        passwordHash,
        status: "ACTIVE",

        department: String(department).trim(),
        branch: branch ? String(branch).trim() : String(department).trim(),

        admissionType: finalAdmissionType,
        admissionYear: finalAdmissionYear,
        currentSemester: expectedSemester,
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
      { success: true, message: "Registration successful. You can now log in.", student },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
import { NextResponse } from "next/server";

import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

import { verifyOTP } from "@/lib/otpUtils";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { enforceTurnstile } from "@/lib/turnstile";
import { AdmissionType } from "@/lib/academicRules";
import { getAcademicProgressionPolicy } from "@/lib/academicProgression";
import { resolveSignupSemester } from "@/lib/academicProgressionRules";
import { sendWelcomeEmail } from "@/lib/emailUtils";

const PATTERNS = {
  name: /^[a-zA-Z\s.]{2,60}$/,
  regNo: /^\d{8,16}$/,
  rollNo: /^[a-zA-Z0-9\-\/]{4,15}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^\+?[0-9]{10,13}$/,
};

const ALLOWED_GENDERS = ["MALE", "FEMALE"] as const;

type Gender = (typeof ALLOWED_GENDERS)[number];

function isValidGender(value: string): value is Gender {
  return ALLOWED_GENDERS.includes(value as Gender);
}

function cleanOptionalString(value: unknown): string | null {
  if (value === undefined || value === null) {
    return null;
  }

  const cleanedValue = String(value).trim();

  return cleanedValue.length > 0 ? cleanedValue : null;
}

function getDuplicateField(
  existingStudent: {
    regNo: string;
    rollNo: string;
    email: string;
  },
  cleanRegNo: string,
  cleanRollNo: string,
  cleanEmail: string
): string {
  if (existingStudent.regNo === cleanRegNo) {
    return "Registration Number";
  }

  if (existingStudent.rollNo === cleanRollNo) {
    return "Roll Number";
  }

  if (existingStudent.email === cleanEmail) {
    return "Email Address";
  }

  return "student details";
}

export async function POST(request: Request) {
  try {
    const ipLimit = await enforceRateLimit("otpVerifyIp", getClientIp(request));
    if (!ipLimit.success) {
      return rateLimitResponse(
        ipLimit,
        "Too many verification attempts. Please try again later."
      );
    }

    let body: Record<string, unknown>;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid request body. Please send valid JSON.",
        },
        { status: 400 }
      );
    }

    const captchaError = await enforceTurnstile(request, body.turnstileToken, "student_signup");
    if (captchaError) return captchaError;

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
      currentSemester,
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

    /*
     * 1. Required-field validation
     */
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
          message:
            "Please fill in all required fields including Gender and verification OTP.",
        },
        { status: 400 }
      );
    }

    /*
     * 2. Input normalization
     */
    const cleanFullName = String(fullName).trim();
    const cleanRegNo = String(regNo).trim().toUpperCase();
    const cleanRollNo = String(rollNo).trim().toUpperCase();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanPassword = String(password);
    const cleanOtp = String(otp).trim();

    const cleanPhone = cleanOptionalString(phone);
    const cleanDepartment = String(department).trim();
    const cleanBranch =
      cleanOptionalString(branch) || cleanDepartment;

    /*
     * 3. Basic normalized input validation
     */
    if (!cleanDepartment) {
      return NextResponse.json(
        {
          success: false,
          message: "Department is required.",
        },
        { status: 400 }
      );
    }

    if (!PATTERNS.name.test(cleanFullName)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Full name must contain only letters, spaces, and periods and must be 2 to 60 characters long.",
        },
        { status: 400 }
      );
    }

    if (!PATTERNS.regNo.test(cleanRegNo)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Registration Number must contain 8 to 16 digits.",
        },
        { status: 400 }
      );
    }

    if (!PATTERNS.rollNo.test(cleanRollNo)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Roll Number must contain 4 to 15 valid characters. Only letters, numbers, hyphens, and slashes are allowed.",
        },
        { status: 400 }
      );
    }

    if (!PATTERNS.email.test(cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        { status: 400 }
      );
    }

    if (cleanPhone && !PATTERNS.phone.test(cleanPhone)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Phone number must contain 10 to 13 digits and may optionally begin with +.",
        },
        { status: 400 }
      );
    }

    if (cleanPassword.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message: "Password must contain at least 8 characters.",
        },
        { status: 400 }
      );
    }

    /*
     * 4. OTP verification
     */
    const emailLimit = await enforceRateLimit("otpVerifyEmail", cleanEmail);
    if (!emailLimit.success) {
      return rateLimitResponse(
        emailLimit,
        "Too many verification attempts for this email. Please try again later."
      );
    }

    const otpResult = await verifyOTP(cleanEmail, cleanOtp);

    if (!otpResult.success) {
      return NextResponse.json(
        {
          success: false,
          message: otpResult.message,
        },
        { status: 400 }
      );
    }

    /*
     * 5. Gender validation
     */
    const normalizedGender = String(gender)
      .trim()
      .toUpperCase();

    if (!isValidGender(normalizedGender)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Gender must be selected as either Male or Female.",
        },
        { status: 400 }
      );
    }

    /*
     * 6. Duplicate student validation
     */
    const existingStudent = await prisma.student.findFirst({
      where: {
        OR: [
          { regNo: cleanRegNo },
          { rollNo: cleanRollNo },
          { email: cleanEmail },
        ],
      },
      select: {
        regNo: true,
        rollNo: true,
        email: true,
      },
    });

    if (existingStudent) {
      const duplicateField = getDuplicateField(
        existingStudent,
        cleanRegNo,
        cleanRollNo,
        cleanEmail
      );

      return NextResponse.json(
        {
          success: false,
          message: `A student account already exists with this ${duplicateField}.`,
        },
        { status: 409 }
      );
    }

    /*
     * 7. Admission type and academic year calculation
     */
    const finalAdmissionType: AdmissionType =
      admissionType === "LATERAL_ENTRY"
        ? "LATERAL_ENTRY"
        : "REGULAR";

    const parsedAdmissionYear = Number.parseInt(
      String(admissionYear),
      10
    );

    const finalAdmissionYear = Number.isNaN(parsedAdmissionYear)
      ? new Date().getFullYear()
      : parsedAdmissionYear;

    const policy = await getAcademicProgressionPolicy();
    const parsedRequestedSem =
      currentSemester !== undefined && currentSemester !== null && String(currentSemester).trim() !== ""
        ? Number.parseInt(String(currentSemester), 10)
        : null;
    const resolvedSignup = resolveSignupSemester(
      policy,
      finalAdmissionYear,
      finalAdmissionType,
      Number.isInteger(parsedRequestedSem) ? parsedRequestedSem : null,
      cleanOptionalString(academicYear)
    );

    if (!resolvedSignup.valid) {
      return NextResponse.json(
        {
          success: false,
          message: resolvedSignup.message || "Invalid admission batch or semester selection.",
        },
        { status: 400 }
      );
    }

    const finalSemester = resolvedSignup.semester;
    const finalAcademicYear = resolvedSignup.academicYear;

    /*
     * 8. Residence type normalization
     */
    const finalResidenceType =
      residenceType === "HOSTELLER"
        ? "HOSTELLER"
        : "DAY_SCHOLAR";

    /*
     * 9. Hostel validation
     */
    let finalHostelName: string | null = null;

    if (finalResidenceType === "HOSTELLER") {
      const cleanHostelName = cleanOptionalString(hostelName);

      if (!cleanHostelName) {
        return NextResponse.json(
          {
            success: false,
            message: `Please select your allotted ${
              normalizedGender === "MALE" ? "Boys" : "Girls"
            } hostel.`,
          },
          { status: 400 }
        );
      }

      const hostelNameLower = cleanHostelName.toLowerCase();

      if (
        normalizedGender === "MALE" &&
        hostelNameLower.includes("girl")
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Male students cannot be registered to a Girls Hostel.",
          },
          { status: 400 }
        );
      }

      if (
        normalizedGender === "FEMALE" &&
        hostelNameLower.includes("boy")
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Female students cannot be registered to a Boys Hostel.",
          },
          { status: 400 }
        );
      }

      finalHostelName = cleanHostelName;
    }

    /*
     * 10. Password hashing
     */
    const passwordHash = await bcrypt.hash(cleanPassword, 12);

    /*
     * 11. Prepare optional fields
     */
    const finalRoomNumber =
      finalResidenceType === "HOSTELLER"
        ? cleanOptionalString(roomNumber)
        : null;

    const finalCurrentAddress =
      cleanOptionalString(currentAddress);

    const finalPermanentAddress =
      cleanOptionalString(permanentAddress);

    const finalGuardianName =
      cleanOptionalString(guardianName);

    const finalGuardianPhone =
      cleanOptionalString(guardianPhone);

    const finalBloodGroup =
      cleanOptionalString(bloodGroup);

    const finalMedicalIssues =
      cleanOptionalString(medicalIssues);

    const finalEmergencyContact =
      cleanOptionalString(emergencyContact);

    /*
     * 12. Create student account
     */
    const student = await prisma.student.create({
      data: {
        regNo: cleanRegNo,
        rollNo: cleanRollNo,
        fullName: cleanFullName,
        email: cleanEmail,
        phone: cleanPhone,

        gender: normalizedGender,
        passwordHash,
        status: "ACTIVE",

        department: cleanDepartment,
        branch: cleanBranch,

        admissionType: finalAdmissionType,
        admissionYear: finalAdmissionYear,
        currentSemester: finalSemester,
        academicYear: finalAcademicYear,

        residenceType: finalResidenceType,
        hostelName:
          finalResidenceType === "HOSTELLER"
            ? finalHostelName
            : null,
        roomNumber: finalRoomNumber,

        currentAddress: finalCurrentAddress,
        permanentAddress: finalPermanentAddress,
        guardianName: finalGuardianName,
        guardianPhone: finalGuardianPhone,
        bloodGroup: finalBloodGroup,
        medicalIssues: finalMedicalIssues,
        emergencyContact: finalEmergencyContact,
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

    /*
     * 13. Send welcome email without blocking signup response
     */
    sendWelcomeEmail({
      email: student.email,
      fullName: student.fullName,
      regNo: student.regNo,
      rollNo: student.rollNo,
      department: student.department,
      currentSemester: student.currentSemester,
    }).catch((error) => {
      console.error(
        "Welcome Email Dispatch Failed:",
        error
      );
    });

    /*
     * 14. Success response
     */
    return NextResponse.json(
      {
        success: true,
        message:
          "Student account registered successfully. You can now login.",
        student,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Student Signup Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create student account.",
      },
      { status: 500 }
    );
  }
}
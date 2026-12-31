import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { createStudentSession, isMobileBearerRequested } from "@/lib/auth";
import { verifyOTP } from "@/lib/otpUtils";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { enforceTurnstile } from "@/lib/turnstile";
import { getEligibleSemester, AdmissionType } from "@/lib/academicRules";
import { getAcademicProgressionPolicy } from "@/lib/academicProgression";
import { resolveSignupSemester } from "@/lib/academicProgressionRules";
import { sendWelcomeEmail } from "@/lib/emailUtils";

const PATTERNS = {
  name: /^[a-zA-Z\s.]{2,60}$/,
  regNo: /^\d{8,16}$/,
  rollNo: /^[a-zA-Z0-9/-]{4,15}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^\+?[0-9]{10,13}$/,
};

const VALID_ADMISSION_TYPES: AdmissionType[] = [
  "REGULAR",
  "LATERAL_ENTRY",
];

const VALID_RESIDENCE_TYPES = [
  "DAY_SCHOLAR",
  "HOSTELLER",
];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action, turnstileToken } = body;

    /*
     * ============================================================
     * 1. STUDENT SIGNUP (SECURED WITH OTP & RIGID ACADEMIC RULES)
     * ============================================================
     */
    if (action === "signup") {
      const captchaError = await enforceTurnstile(request, turnstileToken, "student_signup");
      if (captchaError) return captchaError;
      const ipLimit = await enforceRateLimit("otpVerifyIp", getClientIp(request));
      if (!ipLimit.success) {
        return rateLimitResponse(
          ipLimit,
          "Too many verification attempts. Please try again later."
        );
      }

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
       * ------------------------------------------------------------
       * 1. MANDATORY FIELDS & OTP PRESENCE
       * ------------------------------------------------------------
       */
      if (
        !fullName ||
        !regNo ||
        !rollNo ||
        !email ||
        !gender ||
        !department ||
        !admissionYear ||
        !emergencyContact ||
        !password ||
        !otp
      ) {
        return NextResponse.json(
          {
            success: false,
            message: "Please fill in all mandatory fields including the verification code.",
          },
          { status: 400 }
        );
      }

      /*
       * ------------------------------------------------------------
       * 2. DATA NORMALIZATION
       * ------------------------------------------------------------
       */
      const cleanFullName = String(fullName).trim();
      const cleanRegNo = String(regNo).trim().toUpperCase();
      const cleanRollNo = String(rollNo).trim().toUpperCase();
      const cleanEmail = String(email).trim().toLowerCase();
      const cleanPhone = phone ? String(phone).trim() : null;
      const cleanGuardianPhone = guardianPhone ? String(guardianPhone).trim() : null;
      const cleanEmergencyContact = String(emergencyContact).trim();
      const cleanDepartment = String(department).trim();
      const cleanBranch = branch ? String(branch).trim() : cleanDepartment;
      const cleanOtp = String(otp).trim();

      /*
       * ------------------------------------------------------------
       * 3. VERIFY OTP (STRICT SECURITY CHECK)
       * ------------------------------------------------------------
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
       * ------------------------------------------------------------
       * 4. LEGAL IDENTITY VALIDATION
       * ------------------------------------------------------------
       */
      if (!PATTERNS.name.test(cleanFullName)) {
        return NextResponse.json(
          {
            success: false,
            message: "Legal name must match your Class 10th certificate or official ID (2 to 60 characters with letters, spaces, and periods).",
          },
          { status: 400 }
        );
      }

      if (!["MALE", "FEMALE"].includes(gender)) {
        return NextResponse.json(
          {
            success: false,
            message: "Please select a valid gender (Male or Female).",
          },
          { status: 400 }
        );
      }

      if (!PATTERNS.regNo.test(cleanRegNo)) {
        return NextResponse.json(
          {
            success: false,
            message: "Registration Number must contain only 8 to 16 numeric digits.",
          },
          { status: 400 }
        );
      }

      if (!PATTERNS.rollNo.test(cleanRollNo)) {
        return NextResponse.json(
          {
            success: false,
            message: "Roll Number must contain 4 to 15 valid alphanumeric characters.",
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
            message: "Student phone number must be a valid 10 to 13 digit number.",
          },
          { status: 400 }
        );
      }

      if (cleanGuardianPhone && !PATTERNS.phone.test(cleanGuardianPhone)) {
        return NextResponse.json(
          {
            success: false,
            message: "Guardian phone number must be a valid 10 to 13 digit number.",
          },
          { status: 400 }
        );
      }

      if (!PATTERNS.phone.test(cleanEmergencyContact)) {
        return NextResponse.json(
          {
            success: false,
            message: "Priority emergency SOS contact must be a valid 10 to 13 digit number.",
          },
          { status: 400 }
        );
      }

      if (typeof password !== "string" || password.length < 8) {
        return NextResponse.json(
          {
            success: false,
            message: "Password must be at least 8 characters long and comply with security requirements.",
          },
          { status: 400 }
        );
      }

      /*
       * ------------------------------------------------------------
       * 5. RIGID ACADEMIC MATRIX VALIDATION
       * ------------------------------------------------------------
       */
      const finalAdmissionType = (admissionType || "REGULAR") as AdmissionType;
      if (!VALID_ADMISSION_TYPES.includes(finalAdmissionType)) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid admission type provided.",
          },
          { status: 400 }
        );
      }

      const parsedAdmissionYear = Number.parseInt(String(admissionYear), 10);
      if (Number.isNaN(parsedAdmissionYear)) {
        return NextResponse.json(
          {
            success: false,
            message: "Please select a valid admission year.",
          },
          { status: 400 }
        );
      }

      const policy = await getAcademicProgressionPolicy();
      const parsedSemesterRaw =
        currentSemester !== undefined && currentSemester !== null && String(currentSemester).trim() !== ""
          ? Number.parseInt(String(currentSemester), 10)
          : null;
      const fallbackSem = getEligibleSemester(String(parsedAdmissionYear), finalAdmissionType);
      const resolvedSignup = resolveSignupSemester(
        policy,
        parsedAdmissionYear,
        finalAdmissionType,
        Number.isInteger(parsedSemesterRaw) ? parsedSemesterRaw : null,
        academicYear
      );

      if (!resolvedSignup.valid) {
        return NextResponse.json(
          {
            success: false,
            message:
              resolvedSignup.message ||
              `Academic progression error: Year ${parsedAdmissionYear} (${finalAdmissionType}) registers into Semester ${fallbackSem}.`,
          },
          { status: 400 }
        );
      }

      const expectedSemester = resolvedSignup.semester;
      const finalAcademicYear = resolvedSignup.academicYear;

      /*
       * ------------------------------------------------------------
       * 6. RESIDENCE VALIDATION
       * ------------------------------------------------------------
       */
      const finalResidenceType = residenceType || "DAY_SCHOLAR";
      if (!VALID_RESIDENCE_TYPES.includes(finalResidenceType)) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid residence type.",
          },
          { status: 400 }
        );
      }

      if (finalResidenceType === "HOSTELLER" && !hostelName?.trim()) {
        return NextResponse.json(
          {
            success: false,
            message: "Allotted hostel name is mandatory for hosteller candidates.",
          },
          { status: 400 }
        );
      }

      /*
       * ------------------------------------------------------------
       * 7. DUPLICATE ACCOUNT RECORD VERIFICATION
       * ------------------------------------------------------------
       */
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
        let duplicateField = "Student account";
        if (existingStudent.regNo === cleanRegNo) {
          duplicateField = "Registration Number";
        } else if (existingStudent.rollNo === cleanRollNo) {
          duplicateField = "Roll Number";
        } else if (existingStudent.email === cleanEmail) {
          duplicateField = "Email";
        }

        return NextResponse.json(
          {
            success: false,
            message: `${duplicateField} is already registered on the institutional portal.`,
          },
          { status: 409 }
        );
      }

      /*
       * ------------------------------------------------------------
       * 8. HASH PASSWORD & PERSIST RECORD
       * ------------------------------------------------------------
       */
      const passwordHash = await bcrypt.hash(password, 12);

      const student = await prisma.student.create({
        data: {
          regNo: cleanRegNo,
          rollNo: cleanRollNo,
          fullName: cleanFullName,
          email: cleanEmail,
          phone: cleanPhone,
          gender: gender || null,
          passwordHash,
          department: cleanDepartment,
          branch: cleanBranch,
          admissionType: finalAdmissionType,
          admissionYear: parsedAdmissionYear,
          currentSemester: expectedSemester, // Pass directly as number (Int)
          academicYear: finalAcademicYear,
          residenceType: finalResidenceType,
          hostelName:
            finalResidenceType === "HOSTELLER" ? hostelName?.trim() || null : null,
          roomNumber:
            finalResidenceType === "HOSTELLER" && roomNumber
              ? String(roomNumber).trim()
              : null,
          currentAddress: currentAddress?.trim() || null,
          permanentAddress:
            permanentAddress?.trim() || currentAddress?.trim() || null,
          guardianName: guardianName?.trim() || null,
          guardianPhone: cleanGuardianPhone,
          bloodGroup: bloodGroup?.trim() || "Unknown",
          medicalIssues: medicalIssues?.trim() || null,
          emergencyContact: cleanEmergencyContact,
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

      /*
       * ------------------------------------------------------------
       * 9. DISPATCH ASYNC WELCOME NOTIFICATION EMAIL
       * ------------------------------------------------------------
       */
      sendWelcomeEmail({
        email: student.email,
        fullName: student.fullName,
        regNo: student.regNo,
        rollNo: student.rollNo,
        department: student.department,
        currentSemester: student.currentSemester,
      }).catch((emailError) => {
        console.error("[Post-Signup Welcome Email Error]:", emailError);
      });

      const signupToken = isMobileBearerRequested(request)
        ? await createStudentSession(student.id, student.email)
        : undefined;

      return NextResponse.json(
        {
          success: true,
          message: "Student account enrolled and verified successfully.",
          ...(signupToken ? { accessToken: signupToken, tokenType: "Bearer" } : {}),
          student: {
            id: student.id,
            fullName: student.fullName,
            regNo: student.regNo,
            rollNo: student.rollNo,
            email: student.email,
            department: student.department,
            currentSemester: student.currentSemester,
          },
        },
        { status: 201 }
      );
    }

    /*
     * ============================================================
     * 2. STUDENT LOGIN
     * ============================================================
     */
    if (action === "login") {
      const captchaError = await enforceTurnstile(request, turnstileToken, "student_login");
      if (captchaError) return captchaError;
      const ipLimit = await enforceRateLimit("loginIp", getClientIp(request));
      if (!ipLimit.success) {
        return rateLimitResponse(ipLimit, "Too many login attempts. Please try again later.");
      }

      const { identifier, password } = body;

      if (!identifier || !password) {
        return NextResponse.json(
          {
            success: false,
            message: "Please provide your identifier and password.",
          },
          { status: 400 }
        );
      }

      if (typeof password !== "string") {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid credentials.",
          },
          { status: 400 }
        );
      }

      const cleanIdentifier = String(identifier).trim();
      const cleanUpper = cleanIdentifier.toUpperCase();
      const cleanLower = cleanIdentifier.toLowerCase();

      const accountLimit = await enforceRateLimit("loginAccount", cleanLower);
      if (!accountLimit.success) {
        return rateLimitResponse(
          accountLimit,
          "Too many login attempts for this account. Please try again later."
        );
      }

      const student = await prisma.student.findFirst({
        where: {
          OR: [
            { regNo: cleanUpper },
            { rollNo: cleanUpper },
            { email: cleanLower },
          ],
        },
      });

      if (!student) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid identifier or password.",
          },
          { status: 401 }
        );
      }

      if (student.status && student.status !== "ACTIVE") {
        return NextResponse.json(
          {
            success: false,
            message: "Your account is inactive. Please contact the administrative desk.",
          },
          { status: 403 }
        );
      }

      const isPasswordValid = await bcrypt.compare(
        password,
        student.passwordHash
      );

      if (!isPasswordValid) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid identifier or password.",
          },
          { status: 401 }
        );
      }

      const sessionToken = await createStudentSession(student.id, student.email);

      return NextResponse.json(
        {
          success: true,
          message: "Login successful.",
          ...(isMobileBearerRequested(request)
            ? { accessToken: sessionToken, tokenType: "Bearer" }
            : {}),
          student: {
            id: student.id,
            fullName: student.fullName,
            regNo: student.regNo,
            rollNo: student.rollNo,
            email: student.email,
            department: student.department,
            branch: student.branch,
            currentSemester: student.currentSemester,
            academicYear: student.academicYear,
            residenceType: student.residenceType,
            bloodGroup: student.bloodGroup,
          },
        },
        { status: 200 }
      );
    }

    /*
     * ============================================================
     * 3. FORGOT PASSWORD (DELEGATION NOTICE)
     * ============================================================
     */
    if (action === "forgot-password") {
      const captchaError = await enforceTurnstile(request, turnstileToken, "forgot_password");
      if (captchaError) return captchaError;
      return NextResponse.json(
        {
          success: false,
          message: "Password reset requires email token verification. Use /api/auth/forgot-password.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Invalid action requested.",
      },
      { status: 400 }
    );
  } catch (error) {
    console.error("Student Auth API Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Internal server error occurred.",
      },
      { status: 500 }
    );
  }
}
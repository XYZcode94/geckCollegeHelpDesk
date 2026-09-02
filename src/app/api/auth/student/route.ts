import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { createStudentSession } from "@/lib/auth";

const PATTERNS = {
  name: /^[a-zA-Z\s.]{2,60}$/,
  regNo: /^\d{8,16}$/,
  rollNo: /^[a-zA-Z0-9/-]{4,15}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  phone: /^\+?[0-9]{10,13}$/,
};

const VALID_ADMISSION_TYPES = [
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

    const { action } = body;

    /*
     * ============================================================
     * 1. STUDENT SIGNUP
     * ============================================================
     */

    if (action === "signup") {
      const {
        regNo,
        rollNo,
        fullName,
        email,
        phone,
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
      } = body;

      /*
       * ------------------------------------------------------------
       * MANDATORY FIELD VALIDATION
       * ------------------------------------------------------------
       */

      if (
        !fullName ||
        !regNo ||
        !rollNo ||
        !email ||
        !department ||
        !password
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Please fill in all mandatory fields.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * NORMALIZE INPUT DATA
       * ------------------------------------------------------------
       */

      const cleanFullName = String(fullName).trim();

      const cleanRegNo = String(regNo)
        .trim()
        .toUpperCase();

      const cleanRollNo = String(rollNo)
        .trim()
        .toUpperCase();

      const cleanEmail = String(email)
        .trim()
        .toLowerCase();

      const cleanPhone = phone
        ? String(phone).trim()
        : null;

      const cleanGuardianPhone = guardianPhone
        ? String(guardianPhone).trim()
        : null;

      const cleanEmergencyContact = emergencyContact
        ? String(emergencyContact).trim()
        : null;

      const cleanDepartment = String(department).trim();

      const cleanBranch = branch
        ? String(branch).trim()
        : cleanDepartment;

      /*
       * ------------------------------------------------------------
       * NAME VALIDATION
       * ------------------------------------------------------------
       */

      if (!PATTERNS.name.test(cleanFullName)) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Name must contain only letters, spaces, and periods and must be between 2 and 60 characters.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * REGISTRATION NUMBER VALIDATION
       * ------------------------------------------------------------
       */

      if (!PATTERNS.regNo.test(cleanRegNo)) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Registration Number must contain only 8 to 16 digits.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * ROLL NUMBER VALIDATION
       * ------------------------------------------------------------
       */

      if (!PATTERNS.rollNo.test(cleanRollNo)) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Roll Number must contain 4 to 15 valid alphanumeric characters.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * EMAIL VALIDATION
       * ------------------------------------------------------------
       */

      if (!PATTERNS.email.test(cleanEmail)) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Please enter a valid email address.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * PHONE VALIDATION
       * ------------------------------------------------------------
       */

      if (
        cleanPhone &&
        !PATTERNS.phone.test(cleanPhone)
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Phone number must contain a valid 10 to 13 digit number.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * GUARDIAN PHONE VALIDATION
       * ------------------------------------------------------------
       */

      if (
        cleanGuardianPhone &&
        !PATTERNS.phone.test(cleanGuardianPhone)
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Guardian phone number must contain a valid 10 to 13 digit number.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * EMERGENCY CONTACT VALIDATION
       * ------------------------------------------------------------
       */

      if (
        cleanEmergencyContact &&
        !PATTERNS.phone.test(cleanEmergencyContact)
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Emergency contact must contain a valid 10 to 13 digit number.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * PASSWORD VALIDATION
       * ------------------------------------------------------------
       */

      if (
        typeof password !== "string" ||
        password.length < 8
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Password must be at least 8 characters long.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * ADMISSION TYPE VALIDATION
       * ------------------------------------------------------------
       */

      const finalAdmissionType =
        admissionType || "REGULAR";

      if (
        !VALID_ADMISSION_TYPES.includes(
          finalAdmissionType
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid admission type.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * RESIDENCE TYPE VALIDATION
       * ------------------------------------------------------------
       */

      const finalResidenceType =
        residenceType || "DAY_SCHOLAR";

      if (
        !VALID_RESIDENCE_TYPES.includes(
          finalResidenceType
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid residence type.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * ADMISSION YEAR
       * ------------------------------------------------------------
       */

      const parsedAdmissionYear =
        Number.parseInt(
          String(admissionYear),
          10
        );

      const finalAdmissionYear =
        Number.isInteger(parsedAdmissionYear)
          ? parsedAdmissionYear
          : new Date().getFullYear();

      if (
        finalAdmissionYear < 2000 ||
        finalAdmissionYear >
          new Date().getFullYear() + 1
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid admission year.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * CURRENT SEMESTER
       * ------------------------------------------------------------
       */

      const parsedSemester =
        Number.parseInt(
          String(currentSemester),
          10
        );

      const defaultSemester =
        finalAdmissionType === "LATERAL_ENTRY"
          ? 3
          : 1;

      const finalCurrentSemester =
        Number.isInteger(parsedSemester)
          ? parsedSemester
          : defaultSemester;

      if (
        finalCurrentSemester < 1 ||
        finalCurrentSemester > 8
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Current semester must be between 1 and 8.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * ACADEMIC YEAR
       * ------------------------------------------------------------
       */

      const finalAcademicYear =
        academicYear?.trim() ||
        `${finalAdmissionYear}-${finalAdmissionYear + 4}`;

      /*
       * ------------------------------------------------------------
       * CHECK FOR DUPLICATE STUDENT
       * ------------------------------------------------------------
       */

      const existingStudent =
        await prisma.student.findFirst({
          where: {
            OR: [
              {
                regNo: cleanRegNo,
              },
              {
                rollNo: cleanRollNo,
              },
              {
                email: cleanEmail,
              },
            ],
          },
        });

      if (existingStudent) {
        let duplicateField =
          "Student account";

        if (
          existingStudent.regNo ===
          cleanRegNo
        ) {
          duplicateField =
            "Registration Number";
        } else if (
          existingStudent.rollNo ===
          cleanRollNo
        ) {
          duplicateField =
            "Roll Number";
        } else if (
          existingStudent.email ===
          cleanEmail
        ) {
          duplicateField = "Email";
        }

        return NextResponse.json(
          {
            success: false,
            message:
              `${duplicateField} is already registered.`,
          },
          {
            status: 409,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * HASH PASSWORD
       * ------------------------------------------------------------
       */

      const passwordHash =
        await bcrypt.hash(
          password,
          12
        );

      /*
       * ------------------------------------------------------------
       * CREATE STUDENT ACCOUNT
       * ------------------------------------------------------------
       */

      const student =
        await prisma.student.create({
          data: {
            regNo: cleanRegNo,

            rollNo: cleanRollNo,

            fullName: cleanFullName,

            email: cleanEmail,

            phone: cleanPhone,

            passwordHash,

            department:
              cleanDepartment,

            branch:
              cleanBranch,

            admissionType:
              finalAdmissionType,

            admissionYear:
              finalAdmissionYear,

            currentSemester:
              finalCurrentSemester,

            academicYear:
              finalAcademicYear,

            residenceType:
              finalResidenceType,

            hostelName:
              finalResidenceType ===
              "HOSTELLER"
                ? hostelName?.trim() || null
                : null,

            roomNumber:
              finalResidenceType ===
              "HOSTELLER"
                ? roomNumber?.trim() || null
                : null,

            currentAddress:
              currentAddress?.trim() ||
              null,

            permanentAddress:
              permanentAddress?.trim() ||
              null,

            guardianName:
              guardianName?.trim() ||
              null,

            guardianPhone:
              cleanGuardianPhone,

            bloodGroup:
              bloodGroup || null,

            medicalIssues:
              medicalIssues?.trim() ||
              null,

            emergencyContact:
              cleanEmergencyContact,
          },
        });

      /*
       * ------------------------------------------------------------
       * SUCCESS RESPONSE
       * ------------------------------------------------------------
       */

      return NextResponse.json(
        {
          success: true,

          message:
            "Student account registered successfully.",

          student: {
            id: student.id,

            fullName:
              student.fullName,

            regNo:
              student.regNo,

            rollNo:
              student.rollNo,

            email:
              student.email,

            department:
              student.department,

            currentSemester:
              student.currentSemester,
          },
        },
        {
          status: 201,
        }
      );
    }

    /*
     * ============================================================
     * 2. STUDENT LOGIN
     * ============================================================
     */

    if (action === "login") {
      const {
        identifier,
        password,
      } = body;

      /*
       * ------------------------------------------------------------
       * CREDENTIAL VALIDATION
       * ------------------------------------------------------------
       */

      if (
        !identifier ||
        !password
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Please provide your identifier and password.",
          },
          {
            status: 400,
          }
        );
      }

      if (
        typeof password !== "string"
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid credentials.",
          },
          {
            status: 400,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * NORMALIZE IDENTIFIER
       * ------------------------------------------------------------
       */

      const cleanIdentifier =
        String(identifier).trim();

      const cleanUpper =
        cleanIdentifier.toUpperCase();

      const cleanLower =
        cleanIdentifier.toLowerCase();

      /*
       * ------------------------------------------------------------
       * FIND STUDENT
       * ------------------------------------------------------------
       */

      const student =
        await prisma.student.findFirst({
          where: {
            OR: [
              {
                regNo: cleanUpper,
              },
              {
                rollNo: cleanUpper,
              },
              {
                email: cleanLower,
              },
            ],
          },
        });

      /*
       * ------------------------------------------------------------
       * GENERIC LOGIN ERROR
       *
       * Prevents account enumeration.
       * ------------------------------------------------------------
       */

      if (!student) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid identifier or password.",
          },
          {
            status: 401,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * VERIFY PASSWORD
       * ------------------------------------------------------------
       */

      const isPasswordValid =
        await bcrypt.compare(
          password,
          student.passwordHash
        );

      if (!isPasswordValid) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Invalid identifier or password.",
          },
          {
            status: 401,
          }
        );
      }

      /*
       * ------------------------------------------------------------
       * CREATE AUTHENTICATED SESSION
       * ------------------------------------------------------------
       */

      await createStudentSession(
        student.id,
        student.email
      );

      /*
       * ------------------------------------------------------------
       * LOGIN SUCCESS
       * ------------------------------------------------------------
       */

      return NextResponse.json(
        {
          success: true,

          message:
            "Login successful.",

          student: {
            id: student.id,

            fullName:
              student.fullName,

            regNo:
              student.regNo,

            rollNo:
              student.rollNo,

            email:
              student.email,

            department:
              student.department,

            branch:
              student.branch,

            currentSemester:
              student.currentSemester,

            academicYear:
              student.academicYear,

            residenceType:
              student.residenceType,

            bloodGroup:
              student.bloodGroup,
          },
        },
        {
          status: 200,
        }
      );
    }

    /*
     * ============================================================
     * 3. FORGOT PASSWORD
     * ============================================================
     *
     * IMPORTANT:
     *
     * Password must NOT be directly changed using only
     * Reg No, Roll No, or Email.
     *
     * A secure implementation requires:
     *
     * Request Reset
     *        ↓
     * Generate OTP / Reset Token
     *        ↓
     * Send OTP to verified Email
     *        ↓
     * Verify OTP
     *        ↓
     * Allow Password Reset
     *
     * This route intentionally does not directly reset passwords.
     */

    if (action === "forgot-password") {
      return NextResponse.json(
        {
          success: false,

          message:
            "Password reset requires OTP or verified email confirmation. Direct password reset is not enabled.",
        },
        {
          status: 501,
        }
      );
    }

    /*
     * ============================================================
     * INVALID ACTION
     * ============================================================
     */

    return NextResponse.json(
      {
        success: false,
        message:
          "Invalid action.",
      },
      {
        status: 400,
      }
    );
  } catch (error) {
    console.error(
      "Student Auth API Error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message:
          "Internal server error occurred.",
      },
      {
        status: 500,
      }
    );
  }
}
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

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

    if (
      !fullName ||
      !regNo ||
      !rollNo ||
      !email ||
      !gender ||
      !department ||
      !password
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please fill in all required fields including Gender.",
        },
        {
          status: 400,
        }
      );
    }

    const cleanFullName = fullName.trim();
    const cleanRegNo = regNo.trim().toUpperCase();
    const cleanRollNo = rollNo.trim().toUpperCase();
    const cleanEmail = email.trim().toLowerCase();

    // Strict validation for Gender
    const normalizedGender = String(gender).trim().toUpperCase();
    if (normalizedGender !== "MALE" && normalizedGender !== "FEMALE") {
      return NextResponse.json(
        {
          success: false,
          message: "Gender must be selected as either Male or Female.",
        },
        {
          status: 400,
        }
      );
    }

    if (!PATTERNS.name.test(cleanFullName)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Full name must contain only letters, spaces, and periods.",
        },
        {
          status: 400,
        }
      );
    }

    if (!PATTERNS.regNo.test(cleanRegNo)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Registration Number must contain 8 to 16 digits.",
        },
        {
          status: 400,
        }
      );
    }

    if (!PATTERNS.rollNo.test(cleanRollNo)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Roll Number must contain 4 to 15 valid characters.",
        },
        {
          status: 400,
        }
      );
    }

    if (!PATTERNS.email.test(cleanEmail)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid email address.",
        },
        {
          status: 400,
        }
      );
    }

    if (phone && !PATTERNS.phone.test(phone.trim())) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Phone number must contain 10 to 13 digits.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      guardianPhone &&
      !PATTERNS.phone.test(guardianPhone.trim())
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Guardian phone number must contain 10 to 13 digits.",
        },
        {
          status: 400,
        }
      );
    }

    if (
      emergencyContact &&
      !PATTERNS.phone.test(emergencyContact.trim())
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Emergency contact must contain 10 to 13 digits.",
        },
        {
          status: 400,
        }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Password must contain at least 8 characters.",
        },
        {
          status: 400,
        }
      );
    }

    const existingStudent = await prisma.student.findFirst({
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
      if (existingStudent.regNo === cleanRegNo) {
        return NextResponse.json(
          {
            success: false,
            message:
              "A student account already exists with this Registration Number.",
          },
          {
            status: 409,
          }
        );
      }

      if (existingStudent.rollNo === cleanRollNo) {
        return NextResponse.json(
          {
            success: false,
            message:
              "A student account already exists with this Roll Number.",
          },
          {
            status: 409,
          }
        );
      }

      if (existingStudent.email === cleanEmail) {
        return NextResponse.json(
          {
            success: false,
            message:
              "A student account already exists with this Email Address.",
          },
          {
            status: 409,
          }
        );
      }
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const parsedAdmissionYear = Number.parseInt(admissionYear);

    const finalAdmissionYear = Number.isNaN(parsedAdmissionYear)
      ? new Date().getFullYear()
      : parsedAdmissionYear;

    const finalAdmissionType =
      admissionType === "LATERAL_ENTRY"
        ? "LATERAL_ENTRY"
        : "REGULAR";

    const parsedSemester = Number.parseInt(currentSemester);

    const defaultSemester =
      finalAdmissionType === "LATERAL_ENTRY"
        ? 3
        : 1;

    const finalSemester =
      Number.isNaN(parsedSemester) ||
        parsedSemester < 1 ||
        parsedSemester > 8
        ? defaultSemester
        : parsedSemester;

    const finalAcademicYear =
      academicYear?.trim() ||
      `${finalAdmissionYear}-${finalAdmissionYear + 4}`;

    const finalResidenceType =
      residenceType === "HOSTELLER"
        ? "HOSTELLER"
        : "DAY_SCHOLAR";

    // Dynamic validation & assignment for multi-hostel support
    let finalHostelName: string | null = null;

    if (finalResidenceType === "HOSTELLER") {
      const cleanHostel = hostelName ? String(hostelName).trim() : "";

      if (!cleanHostel) {
        return NextResponse.json(
          {
            success: false,
            message: `Please select your allotted ${normalizedGender === "MALE" ? "Boys" : "Girls"
              } hostel.`,
          },
          { status: 400 }
        );
      }

      // Security check: Never permit cross-gender assignment
      if (normalizedGender === "MALE" && cleanHostel.toLowerCase().includes("girl")) {
        return NextResponse.json(
          {
            success: false,
            message: "Male students cannot be registered to a Girls Hostel.",
          },
          { status: 400 }
        );
      }

      if (normalizedGender === "FEMALE" && cleanHostel.toLowerCase().includes("boy")) {
        return NextResponse.json(
          {
            success: false,
            message: "Female students cannot be registered to a Boys Hostel.",
          },
          { status: 400 }
        );
      }

      finalHostelName = cleanHostel;
    }

    const student = await prisma.student.create({
      data: {
        regNo: cleanRegNo,
        rollNo: cleanRollNo,
        fullName: cleanFullName,
        email: cleanEmail,
        phone: phone?.trim() || null,
        gender: (normalizedGender as "MALE" | "FEMALE") || null,
        passwordHash,

        department: department.trim(),
        branch: branch?.trim() || department.trim(),

        admissionType: finalAdmissionType,
        admissionYear: Number.parseInt(String(finalAdmissionYear), 10),
        currentSemester: Number.parseInt(String(finalSemester), 10),
        academicYear: finalAcademicYear,

        residenceType: finalResidenceType,
        hostelName:
          finalResidenceType === "HOSTELLER"
            ? finalHostelName?.trim() || null
            : null,

        roomNumber:
          finalResidenceType === "HOSTELLER"
            ? roomNumber?.trim() || null
            : null,

        currentAddress: currentAddress?.trim() || null,
        permanentAddress: permanentAddress?.trim() || null,

        guardianName: guardianName?.trim() || null,
        guardianPhone: guardianPhone?.trim() || null,

        bloodGroup: bloodGroup?.trim() || null,
        medicalIssues: medicalIssues?.trim() || null,
        emergencyContact: emergencyContact?.trim() || null,
      },
      select: {
        id: true,
        fullName: true,
        regNo: true,
        rollNo: true,
        email: true,
        department: true,
        currentSemester: true,
        gender: true,      // Add this
        hostelName: true,  // Add this
      },
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "Student account registered successfully. You can now login.",
        student: {
          id: student.id,
          fullName: student.fullName,
          regNo: student.regNo,
          rollNo: student.rollNo,
          email: student.email,
          gender: student.gender,
          hostelName: student.hostelName,
        },
      },
      {
        status: 201,
      }
    );
  } catch (error) {
    console.error("Student Signup Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create student account.",
      },
      {
        status: 500,
      }
    );
  }
}
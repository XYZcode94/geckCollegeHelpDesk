import { NextResponse } from "next/server";
import { AdmissionType, Gender, ResidenceType } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getStudentSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const PATTERNS = {
  name: /^[a-zA-Z\s.]{2,60}$/,
  regNo: /^\d{8,16}$/,
  rollNo: /^[a-zA-Z0-9\-\/]{4,15}$/,
  phone: /^\+?[0-9]{10,13}$/,
};

const CLEAN_OPTIONAL = (v: unknown): string | null => {
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s.length > 0 ? s : null;
};

export async function GET(request: Request) {
  try {
    const session = await getStudentSession(request);
    if (!session || !session.studentId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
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
        gender: true,
        department: true,
        branch: true,
        admissionType: true,
        admissionYear: true,
        currentSemester: true,
        academicYear: true,
        residenceType: true,
        hostelName: true,
        roomNumber: true,
        verificationStatus: true,
        verificationNote: true,
        verificationFlaggedFields: true,
        verifiedByName: true,
        verifiedAt: true,
        verificationSubmittedAt: true,
      },
    });

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      verification: {
        ...student,
        verifiedAt: student.verifiedAt?.toISOString() ?? null,
        verificationSubmittedAt: student.verificationSubmittedAt?.toISOString() ?? null,
      },
    });
  } catch (error) {
    console.error("Student Verification GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load verification status." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getStudentSession(request);
    if (!session || !session.studentId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const current = await prisma.student.findUnique({
      where: { id: session.studentId },
      select: {
        id: true,
        verificationStatus: true,
        gender: true,
        department: true,
        residenceType: true,
        hostelName: true,
      },
    });

    if (!current) {
      return NextResponse.json(
        { success: false, message: "Student record not found." },
        { status: 404 }
      );
    }

    if (current.verificationStatus === "APPROVED") {
      return NextResponse.json(
        {
          success: false,
          message:
            "Your official details are already verified and locked. Request a correction from Webmaster if anything needs to change.",
        },
        { status: 403 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const fullName = String(body.fullName ?? "").trim();
    const regNo = String(body.regNo ?? "").trim().toUpperCase();
    const rollNo = String(body.rollNo ?? "").trim().toUpperCase();
    const phone = CLEAN_OPTIONAL(body.phone);
    const genderRaw = String(body.gender ?? current.gender ?? "").trim().toUpperCase();
    const department = String(body.department ?? "").trim();
    const branch = CLEAN_OPTIONAL(body.branch) || department;
    const admissionTypeRaw = String(body.admissionType ?? "REGULAR").trim().toUpperCase();
    const admissionYear = Number.parseInt(String(body.admissionYear ?? ""), 10);
    const currentSemester = Number.parseInt(String(body.currentSemester ?? ""), 10);
    const residenceTypeRaw = String(body.residenceType ?? current.residenceType ?? "DAY_SCHOLAR")
      .trim()
      .toUpperCase();
    const hostelName = CLEAN_OPTIONAL(body.hostelName);
    const roomNumber = CLEAN_OPTIONAL(body.roomNumber);

    if (!PATTERNS.name.test(fullName)) {
      return NextResponse.json(
        { success: false, message: "Full name must be 2-60 characters (letters, spaces, periods)." },
        { status: 400 }
      );
    }
    if (!PATTERNS.regNo.test(regNo)) {
      return NextResponse.json(
        { success: false, message: "Registration Number must contain 8 to 16 digits." },
        { status: 400 }
      );
    }
    if (!PATTERNS.rollNo.test(rollNo)) {
      return NextResponse.json(
        { success: false, message: "Roll Number must contain 4 to 15 valid characters." },
        { status: 400 }
      );
    }
    if (phone && !PATTERNS.phone.test(phone)) {
      return NextResponse.json(
        { success: false, message: "Phone number must contain 10 to 13 digits." },
        { status: 400 }
      );
    }
    if (genderRaw !== "MALE" && genderRaw !== "FEMALE") {
      return NextResponse.json(
        { success: false, message: "Gender must be Male or Female." },
        { status: 400 }
      );
    }
    if (!department) {
      return NextResponse.json(
        { success: false, message: "Department is required." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(admissionYear) || admissionYear < 2019 || admissionYear > 2035) {
      return NextResponse.json(
        { success: false, message: "Enter a valid admission year (2019-2035)." },
        { status: 400 }
      );
    }
    if (!Number.isInteger(currentSemester) || currentSemester < 1 || currentSemester > 8) {
      return NextResponse.json(
        { success: false, message: "Semester must be between 1 and 8." },
        { status: 400 }
      );
    }

    const finalAdmissionType: AdmissionType =
      admissionTypeRaw === "LATERAL_ENTRY" ? "LATERAL_ENTRY" : "REGULAR";
    const finalResidenceType: ResidenceType =
      residenceTypeRaw === "HOSTELLER" ? "HOSTELLER" : "DAY_SCHOLAR";

    if (finalResidenceType === "HOSTELLER" && !hostelName) {
      return NextResponse.json(
        { success: false, message: "Please select your allotted hostel." },
        { status: 400 }
      );
    }

    const duplicate = await prisma.student.findFirst({
      where: {
        id: { not: current.id },
        OR: [{ regNo }, { rollNo }],
      },
      select: { regNo: true, rollNo: true },
    });

    if (duplicate) {
      const field = duplicate.regNo === regNo ? "Registration Number" : "Roll Number";
      return NextResponse.json(
        { success: false, message: `Another student account already uses this ${field}.` },
        { status: 409 }
      );
    }

    const updated = await prisma.student.update({
      where: { id: current.id },
      data: {
        fullName,
        regNo,
        rollNo,
        phone,
        gender: genderRaw as Gender,
        department,
        branch,
        admissionType: finalAdmissionType,
        admissionYear,
        currentSemester,
        residenceType: finalResidenceType,
        hostelName: finalResidenceType === "HOSTELLER" ? hostelName : null,
        roomNumber: finalResidenceType === "HOSTELLER" ? roomNumber : null,
        verificationStatus: "PENDING",
        verificationFlaggedFields: [],
        verificationNote: null,
        verificationSubmittedAt: new Date(),
      },
      select: {
        id: true,
        fullName: true,
        regNo: true,
        rollNo: true,
        email: true,
        phone: true,
        gender: true,
        department: true,
        branch: true,
        admissionType: true,
        admissionYear: true,
        currentSemester: true,
        residenceType: true,
        hostelName: true,
        roomNumber: true,
        verificationStatus: true,
        verificationNote: true,
        verificationFlaggedFields: true,
        verificationSubmittedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Official details updated and resubmitted for verification.",
      student: {
        ...updated,
        verificationSubmittedAt: updated.verificationSubmittedAt?.toISOString() ?? null,
      },
    });
  } catch (error) {
    console.error("Student Verification PUT Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to resubmit official details." },
      { status: 500 }
    );
  }
}

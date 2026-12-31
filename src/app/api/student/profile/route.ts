import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getStudentSession } from "@/lib/auth";
import { normalizeHouseSelection } from "@/lib/studentRegistration";

const SAFE_STUDENT_SELECT = {
  id: true,
  fullName: true,
  regNo: true,
  rollNo: true,
  email: true,
  phone: true,
  emailVerified: true,
  emailVerifiedAt: true,
  phoneVerified: true,
  phoneVerifiedAt: true,
  gender: true, // Selected for immutable profile view
  profileImage: true,
  department: true,
  branch: true,
  admissionType: true,
  admissionYear: true,
  currentSemester: true,
  academicYear: true,
  residenceType: true,
  hostelName: true,
  roomNumber: true,
  house: true,
  currentAddress: true,
  permanentAddress: true,
  pincode: true,
  guardianName: true,
  guardianPhone: true,
  bloodGroup: true,
  medicalIssues: true,
  emergencyContact: true,
  verificationStatus: true,
  verificationNote: true,
  verificationFlaggedFields: true,
  verifiedByName: true,
  verifiedAt: true,
  verificationSubmittedAt: true,
} as const;

function sanitizeProfileImageUrl(value: unknown): { valid: boolean; value: string | null } {
  if (value === null || value === "") return { valid: true, value: null };
  if (typeof value !== "string") return { valid: false, value: null };
  const trimmed = value.trim();
  if (!trimmed) return { valid: true, value: null };
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return { valid: true, value: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return { valid: true, value: trimmed };
    }
  } catch {
    return { valid: false, value: null };
  }
  return { valid: false, value: null };
}

export async function GET(request: Request) {
  try {
    const session = await getStudentSession(request);

    if (!session || !session.email || session.role !== "student") {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const student = await prisma.student.findUnique({
      where: { id: session.studentId },
      select: SAFE_STUDENT_SELECT,
    });

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student record not found." },
        { status: 404 }
      );
    }

    const [recentComplaints, totalComplaints] = await Promise.all([
      prisma.grievanceTicket.findMany({
        where: { studentEmail: student.email },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      prisma.grievanceTicket.count({
        where: { studentEmail: student.email },
      }),
    ]);

    return NextResponse.json({
      success: true,
      student,
      recentComplaints,
      totalComplaints,
    });
  } catch (error) {
    console.error("Profile Fetch API Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch student profile." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getStudentSession(request);

    if (!session || !session.email || session.role !== "student") {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const {
      phone,
      profileImage,
      roomNumber,
      house,
      currentAddress,
      permanentAddress,
      pincode,
      guardianName,
      guardianPhone,
      bloodGroup,
      medicalIssues,
      emergencyContact,
    } = body as Record<string, unknown>;

    let nextProfileImage: string | null | undefined = undefined;
    if (profileImage !== undefined) {
      const sanitized = sanitizeProfileImageUrl(profileImage);
      if (!sanitized.valid) {
        return NextResponse.json(
          { success: false, message: "Invalid profile image URL." },
          { status: 400 }
        );
      }
      nextProfileImage = sanitized.value;
    }

    let nextHouse: string | null | undefined = undefined;
    if (house !== undefined) {
      const checked = normalizeHouseSelection(house);
      if (!checked.valid) {
        return NextResponse.json(
          { success: false, message: "Invalid house selection. Choose RED, BLUE, GREEN, YELLOW, or clear." },
          { status: 400 }
        );
      }
      nextHouse = checked.value;
    }

    let nextPincode: string | null | undefined = undefined;
    if (pincode !== undefined) {
      if (pincode === null || pincode === "") {
        nextPincode = null;
      } else if (typeof pincode === "string" && /^[1-9][0-9]{5}$/.test(pincode.trim())) {
        nextPincode = pincode.trim();
      } else {
        return NextResponse.json(
          { success: false, message: "Invalid pincode. Enter a valid 6-digit PIN code." },
          { status: 400 }
        );
      }
    }

    const toNullableString = (val: unknown) =>
      typeof val === "string" ? val.trim() || null : val === null ? null : undefined;

    const nextPhoneVal = phone !== undefined ? toNullableString(phone) : undefined;
    const existingPhoneRow =
      nextPhoneVal !== undefined
        ? await prisma.student.findUnique({
            where: { id: session.studentId },
            select: { phone: true },
          })
        : null;
    const phoneChanged =
      nextPhoneVal !== undefined && (existingPhoneRow?.phone ?? null) !== nextPhoneVal;

    // Notice: gender, residenceType, hostelName, passwordHash, and resetToken are strictly excluded from mutation and response.
    const updated = await prisma.student.update({
      where: { id: session.studentId },
      data: {
        ...(nextProfileImage !== undefined && { profileImage: nextProfileImage }),
        ...(nextPhoneVal !== undefined && { phone: nextPhoneVal }),
        ...(phoneChanged && { phoneVerified: false, phoneVerifiedAt: null }),
        ...(roomNumber !== undefined && { roomNumber: toNullableString(roomNumber) }),
        ...(nextHouse !== undefined && { house: nextHouse }),
        ...(currentAddress !== undefined && { currentAddress: toNullableString(currentAddress) }),
        ...(permanentAddress !== undefined && { permanentAddress: toNullableString(permanentAddress) }),
        ...(nextPincode !== undefined && { pincode: nextPincode }),
        ...(guardianName !== undefined && { guardianName: toNullableString(guardianName) }),
        ...(guardianPhone !== undefined && { guardianPhone: toNullableString(guardianPhone) }),
        ...(bloodGroup !== undefined && { bloodGroup: toNullableString(bloodGroup) }),
        ...(medicalIssues !== undefined && { medicalIssues: toNullableString(medicalIssues) }),
        ...(emergencyContact !== undefined && { emergencyContact: toNullableString(emergencyContact) }),
      },
      select: SAFE_STUDENT_SELECT,
    });

    return NextResponse.json({
      success: true,
      message: "Profile details updated successfully.",
      student: updated,
    });
  } catch (error) {
    console.error("Profile Update API Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update profile." },
      { status: 500 }
    );
  }
}

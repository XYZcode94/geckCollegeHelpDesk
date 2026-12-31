import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getStudentSession } from "@/lib/auth";
import { ResidenceType } from "@prisma/client";
import { normalizeHouseSelection } from "@/lib/studentRegistration";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await getStudentSession(request);

    if (!session || !session.studentId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in." },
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
        emailVerified: true,
        emailVerifiedAt: true,
        phoneVerified: true,
        phoneVerifiedAt: true,
        profileImage: true,
        gender: true,
        department: true,
        branch: true,
        admissionType: true,
        admissionYear: true,
        academicYear: true,
        currentSemester: true,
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
        status: true,
        verificationStatus: true,
        verificationNote: true,
        verificationFlaggedFields: true,
        verifiedByName: true,
        verifiedAt: true,
        verificationSubmittedAt: true,
      },
    });

    if (!student || student.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "Student record not found or inactive." },
        { status: 404 }
      );
    }

    const [recentComplaints, totalComplaints] = await Promise.all([
      prisma.grievanceTicket.findMany({
        where: { studentId: student.id },
        select: {
          id: true,
          ticketNumber: true,
          category: true,
          context: true,
          description: true,
          status: true,
          urgency: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: 3,
      }),
      prisma.grievanceTicket.count({
        where: { studentId: student.id },
      }),
    ]);

    return NextResponse.json({
      success: true,
      student,
      recentComplaints: recentComplaints.map((c) => ({
        ...c,
        createdAt: c.createdAt.toISOString(),
      })),
      totalComplaints,
    });
  } catch (error) {
    console.error("Student Profile GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch student profile." },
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

    const body = await request.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const {
      profileImage,
      phone,
      residenceType,
      hostelName,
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
    } = body;

    const sanitize = (val: unknown) =>
      val !== undefined ? (val ? String(val).trim() : null) : undefined;

    // Validate and cast residenceType to Prisma enum
    let resolvedResidence: ResidenceType | undefined = undefined;
    const cleanResidence = sanitize(residenceType);
    if (cleanResidence && (cleanResidence === "HOSTELLER" || cleanResidence === "DAY_SCHOLAR")) {
      resolvedResidence = cleanResidence as ResidenceType;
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
      const cleaned = pincode === null ? "" : String(pincode).trim();
      if (!cleaned) {
        nextPincode = null;
      } else if (/^[1-9][0-9]{5}$/.test(cleaned)) {
        nextPincode = cleaned;
      } else {
        return NextResponse.json(
          { success: false, message: "Invalid pincode. Enter a valid 6-digit PIN code." },
          { status: 400 }
        );
      }
    }

    const nextPhoneVal = sanitize(phone);
    const existingStudent =
      nextPhoneVal !== undefined
        ? await prisma.student.findUnique({
            where: { id: session.studentId },
            select: { phone: true },
          })
        : null;
    const phoneChanged =
      nextPhoneVal !== undefined && (existingStudent?.phone ?? null) !== nextPhoneVal;

    const updated = await prisma.student.update({
      where: { id: session.studentId },
      data: {
        profileImage: sanitize(profileImage),
        phone: nextPhoneVal,
        ...(phoneChanged && { phoneVerified: false, phoneVerifiedAt: null }),
        residenceType: resolvedResidence,
        hostelName: sanitize(hostelName),
        roomNumber: sanitize(roomNumber),
        ...(nextHouse !== undefined && { house: nextHouse }),
        currentAddress: sanitize(currentAddress),
        permanentAddress: sanitize(permanentAddress),
        ...(nextPincode !== undefined && { pincode: nextPincode }),
        guardianName: sanitize(guardianName),
        guardianPhone: sanitize(guardianPhone),
        bloodGroup: sanitize(bloodGroup),
        medicalIssues: sanitize(medicalIssues),
        emergencyContact: sanitize(emergencyContact),
      },
      select: {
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
        profileImage: true,
        gender: true,
        department: true,
        branch: true,
        admissionType: true,
        admissionYear: true,
        academicYear: true,
        currentSemester: true,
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
        status: true,
        verificationStatus: true,
        verificationNote: true,
        verificationFlaggedFields: true,
        verifiedByName: true,
        verifiedAt: true,
        verificationSubmittedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile details updated successfully.",
      student: updated,
    });
  } catch (error) {
    console.error("Student Profile PUT Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update profile." },
      { status: 500 }
    );
  }
}
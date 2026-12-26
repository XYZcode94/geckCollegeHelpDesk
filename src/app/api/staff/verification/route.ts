import { NextResponse } from "next/server";
import { EmploymentType } from "@prisma/client";
import prisma from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await getStaffSession(request);
    const staffId = session?.staffId || (session as { id?: string })?.id;
    if (!staffId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const staff = await prisma.staff.findUnique({
      where: { id: staffId },
      select: {
        id: true,
        fullName: true,
        employeeId: true,
        email: true,
        phone: true,
        department: true,
        designation: true,
        role: true,
        employmentType: true,
        verificationStatus: true,
        verificationNote: true,
        verificationFlaggedFields: true,
        verifiedByName: true,
        verifiedAt: true,
        verificationSubmittedAt: true,
      },
    });

    if (!staff) {
      return NextResponse.json(
        { success: false, message: "Staff record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      verification: {
        ...staff,
        verifiedAt: staff.verifiedAt?.toISOString() ?? null,
        verificationSubmittedAt: staff.verificationSubmittedAt?.toISOString() ?? null,
      },
    });
  } catch (error) {
    console.error("Staff Verification GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load verification status." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await getStaffSession(request);
    const staffId = session?.staffId || (session as { id?: string })?.id;
    if (!staffId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const current = await prisma.staff.findUnique({
      where: { id: staffId },
      select: { id: true, verificationStatus: true },
    });

    if (!current) {
      return NextResponse.json(
        { success: false, message: "Staff record not found." },
        { status: 404 }
      );
    }

    if (current.verificationStatus === "APPROVED") {
      return NextResponse.json(
        {
          success: false,
          message: "Your official details are already verified and locked.",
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
    const employeeId = String(body.employeeId ?? "").trim().toUpperCase();
    const department = String(body.department ?? "").trim();
    const designation = String(body.designation ?? "").trim();
    const phone =
      body.phone !== undefined && body.phone !== null && String(body.phone).trim()
        ? String(body.phone).trim()
        : null;
    const employmentTypeRaw = String(body.employmentType ?? "PERMANENT").trim().toUpperCase();
    const employmentType: EmploymentType = (
      ["PERMANENT", "TEMPORARY", "GUEST"].includes(employmentTypeRaw)
        ? employmentTypeRaw
        : "PERMANENT"
    ) as EmploymentType;

    if (fullName.length < 2 || fullName.length > 80) {
      return NextResponse.json(
        { success: false, message: "Full name must be 2 to 80 characters." },
        { status: 400 }
      );
    }
    if (employeeId.length < 2 || employeeId.length > 32) {
      return NextResponse.json(
        { success: false, message: "Employee ID must be 2 to 32 characters." },
        { status: 400 }
      );
    }
    if (!department || !designation) {
      return NextResponse.json(
        { success: false, message: "Department and designation are required." },
        { status: 400 }
      );
    }

    const duplicate = await prisma.staff.findFirst({
      where: {
        id: { not: current.id },
        employeeId,
      },
      select: { id: true },
    });
    if (duplicate) {
      return NextResponse.json(
        { success: false, message: "Another staff account already uses this Employee ID." },
        { status: 409 }
      );
    }

    const updated = await prisma.staff.update({
      where: { id: current.id },
      data: {
        fullName,
        employeeId,
        department,
        designation,
        phone,
        employmentType,
        verificationStatus: "PENDING",
        verificationFlaggedFields: [],
        verificationNote: null,
        verificationSubmittedAt: new Date(),
      },
      select: {
        id: true,
        fullName: true,
        employeeId: true,
        email: true,
        phone: true,
        department: true,
        designation: true,
        role: true,
        employmentType: true,
        verificationStatus: true,
        verificationNote: true,
        verificationFlaggedFields: true,
        verificationSubmittedAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Official staff details updated and resubmitted for verification.",
      staff: {
        ...updated,
        verificationSubmittedAt: updated.verificationSubmittedAt?.toISOString() ?? null,
      },
    });
  } catch (error) {
    console.error("Staff Verification PUT Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to resubmit official staff details." },
      { status: 500 }
    );
  }
}

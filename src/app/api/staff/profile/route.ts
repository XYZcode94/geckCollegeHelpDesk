import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getStaffSession();
    const staffId = session?.staffId || (session as any)?.id;

    if (!staffId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in again." },
        { status: 401 }
      );
    }

    const staff = await prisma.staff.findUnique({
      where: { id: staffId },
      select: {
        id: true,
        fullName: true,
        email: true,
        employeeId: true,
        department: true,
        designation: true,
        role: true,
        phone: true,
        avatarUrl: true,
        employmentType: true,
        dateOfJoining: true,
        status: true,
        hostelScope: true,
      },
    });

    if (!staff) {
      return NextResponse.json(
        { success: false, message: "Staff record not found." },
        { status: 404 }
      );
    }

    const profileData = {
      ...staff,
      joiningDate: staff.dateOfJoining,
    };

    return NextResponse.json({
      success: true,
      staff: profileData,
      profile: profileData,
      data: profileData,
    });
  } catch (error) {
    console.error("Fetch profile error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getStaffSession();
    const staffId = session?.staffId || (session as any)?.id;

    if (!staffId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in again." },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body) {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const { phone, avatarUrl } = body;
    const dataToUpdate: { phone?: string | null; avatarUrl?: string | null } = {};

    if (phone !== undefined) {
      dataToUpdate.phone = typeof phone === "string" ? phone.trim() : null;
    }

    if (avatarUrl !== undefined) {
      dataToUpdate.avatarUrl = typeof avatarUrl === "string" ? avatarUrl.trim() : null;
    }

    const updated = await prisma.staff.update({
      where: { id: staffId },
      data: dataToUpdate,
      select: {
        id: true,
        phone: true,
        avatarUrl: true,
        fullName: true,
        employeeId: true,
        department: true,
        designation: true,
        role: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      staff: updated,
      profile: updated,
      data: updated,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}
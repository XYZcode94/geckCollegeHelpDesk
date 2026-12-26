import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getStaffSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await getStaffSession(req);
    const staffId = session?.staffId || (session as { id?: string })?.id;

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
        verificationStatus: true,
        verificationNote: true,
        verificationFlaggedFields: true,
        verifiedByName: true,
        verifiedAt: true,
        verificationSubmittedAt: true,
        facultyProfile: {
          select: {
            id: true,
            facultyCode: true,
            defaultPhotoUrl: true,
            office: true,
            bio: true,
          },
        },
      },
    });

    if (!staff) {
      return NextResponse.json(
        { success: false, message: "Staff record not found." },
        { status: 404 }
      );
    }

    // Two-tier resolution: Personal photo overrides institutional default photo
    const defaultPhotoUrl = staff.facultyProfile?.defaultPhotoUrl || null;
    const effectivePhotoUrl = staff.avatarUrl || defaultPhotoUrl;

    const profileData = {
      ...staff,
      avatarUrl: staff.avatarUrl,
      defaultPhotoUrl,
      effectivePhotoUrl,
      joiningDate: staff.dateOfJoining,
    };

    return NextResponse.json({
      success: true,
      staff: profileData,
      profile: profileData,
      data: profileData,
    });
  } catch (error: unknown) {
    console.error("Fetch profile error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getStaffSession(req);
    const staffId = session?.staffId || (session as { id?: string })?.id;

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

    // Explicitly allow setting avatarUrl to null (removing personal photo restores default)
    if (avatarUrl !== undefined) {
      dataToUpdate.avatarUrl =
        typeof avatarUrl === "string" && avatarUrl.trim().length > 0
          ? avatarUrl.trim()
          : null;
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
        facultyProfile: {
          select: {
            defaultPhotoUrl: true,
          },
        },
      },
    });

    const defaultPhotoUrl = updated.facultyProfile?.defaultPhotoUrl || null;
    const effectivePhotoUrl = updated.avatarUrl || defaultPhotoUrl;

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      staff: {
        ...updated,
        defaultPhotoUrl,
        effectivePhotoUrl,
      },
      profile: {
        ...updated,
        defaultPhotoUrl,
        effectivePhotoUrl,
      },
    });
  } catch (error: unknown) {
    console.error("Update profile error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}
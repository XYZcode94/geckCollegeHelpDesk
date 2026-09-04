import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import prisma from "@/lib/prisma";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "college_super_secure_jwt_secret_key_2026"
);

// Internal Auth Guard Helper
async function verifyAdminAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get("admin_session")?.value;

  if (!token) {
    return { authorized: false, status: 401, message: "Unauthorized: Missing administrative session." };
  }

  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    if (payload.role !== "ADMIN") {
      return { authorized: false, status: 403, message: "Forbidden: Administrative role required." };
    }
    return { authorized: true, adminId: payload.id as string };
  } catch {
    return { authorized: false, status: 401, message: "Unauthorized: Invalid or expired session." };
  }
}

// GET: Fetch all staff accounts
export async function GET() {
  const auth = await verifyAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  try {
    const staffList = await prisma.staff.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        employeeId: true,
        department: true,
        designation: true,
        phone: true,
        role: true,
        status: true,
        mustChangePassword: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, staff: staffList });
  } catch (error: any) {
    console.error("Fetch staff error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch staff directory." },
      { status: 500 }
    );
  }
}

// PATCH: Toggle account status (ACTIVE <-> SUSPENDED)
export async function PATCH(req: Request) {
  const auth = await verifyAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  try {
    const body = await req.json().catch(() => null);
    if (!body || !body.id || !body.status) {
      return NextResponse.json(
        { success: false, message: "Staff ID and new status are required." },
        { status: 400 }
      );
    }

    const { id, status } = body;

    // Prevent admin self-suspension
    if (id === auth.adminId) {
      return NextResponse.json(
        { success: false, message: "Action Denied: You cannot suspend your own active administrator account." },
        { status: 400 }
      );
    }

    const updated = await prisma.staff.update({
      where: { id },
      data: { status },
      select: {
        id: true,
        fullName: true,
        email: true,
        status: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Staff account status updated to ${status}.`,
      staff: updated,
    });
  } catch (error: any) {
    console.error("Update staff status error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to update staff status." },
      { status: 500 }
    );
  }
}

// DELETE: Remove staff account (with dependency checks)
export async function DELETE(req: Request) {
  const auth = await verifyAdminAuth();
  if (!auth.authorized) {
    return NextResponse.json({ success: false, message: auth.message }, { status: auth.status });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Staff ID query parameter is required." },
        { status: 400 }
      );
    }

    // Prevent admin self-deletion
    if (id === auth.adminId) {
      return NextResponse.json(
        { success: false, message: "Action Denied: You cannot delete your own master administrator account." },
        { status: 400 }
      );
    }

    // Find target user to verify they exist and are not the primary admin
    const targetStaff = await prisma.staff.findUnique({
      where: { id },
      select: { id: true, email: true, role: true },
    });

    if (!targetStaff) {
      return NextResponse.json(
        { success: false, message: "Staff account not found." },
        { status: 404 }
      );
    }

    if (targetStaff.email === "admin@gec.ac.in") {
      return NextResponse.json(
        { success: false, message: "Root system admin cannot be removed." },
        { status: 403 }
      );
    }

    await prisma.staff.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Staff member deleted successfully.",
    });
  } catch (error: any) {
    console.error("Delete staff error:", error);

    // Check for Prisma foreign key constraint code
    if (error.code === "P2003") {
      return NextResponse.json(
        {
          success: false,
          message: "Cannot delete this staff member: they have linked institutional records (notices, grievances, courses). Consider setting their status to SUSPENDED instead.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Failed to delete staff member." },
      { status: 500 }
    );
  }
}
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET: Fetch all staff accounts
export async function GET() {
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
      { success: false, message: "Failed to fetch staff members." },
      { status: 500 }
    );
  }
}

// PATCH: Toggle status (ACTIVE <-> SUSPENDED)
export async function PATCH(req: Request) {
  try {
    const { id, status } = await req.json();

    if (!id || !status) {
      return NextResponse.json(
        { success: false, message: "Staff ID and new status are required." },
        { status: 400 }
      );
    }

    const updated = await prisma.staff.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({
      success: true,
      message: `Staff status updated to ${status}.`,
      staff: updated,
    });
  } catch (error: any) {
    console.error("Update staff status error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update staff status." },
      { status: 500 }
    );
  }
}

// DELETE: Remove staff record
export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Staff ID is required." },
        { status: 400 }
      );
    }

    await prisma.staff.delete({ where: { id } });

    return NextResponse.json({
      success: true,
      message: "Staff member deleted successfully.",
    });
  } catch (error: any) {
    console.error("Delete staff error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete staff member." },
      { status: 500 }
    );
  }
}
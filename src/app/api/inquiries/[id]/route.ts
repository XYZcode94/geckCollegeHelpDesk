import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { getUnifiedAdminSession } from "@/lib/auth";

const INQUIRY_MANAGER_ROLES = new Set(["WEBMASTER", "REGISTRAR", "ADMIN", "SUPER_ADMIN"]);

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const [staffAuth, adminAuth] = await Promise.all([
      getAuthorizedStaff(),
      getUnifiedAdminSession(request),
    ]);
    if (!staffAuth && !adminAuth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }
    if (!adminAuth && (!staffAuth || !INQUIRY_MANAGER_ROLES.has(staffAuth.session.role))) {
      return NextResponse.json({ success: false, message: "Forbidden." }, { status: 403 });
    }
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !["PENDING", "RESOLVED"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "Invalid status provided." },
        { status: 400 }
      );
    }

    const updatedInquiry = await prisma.inquiry.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json(
      { success: true, data: updatedInquiry },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to update inquiry:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const [staffAuth, adminAuth] = await Promise.all([
      getAuthorizedStaff(),
      getUnifiedAdminSession(request),
    ]);
    if (!staffAuth && !adminAuth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }
    if (!adminAuth && (!staffAuth || !INQUIRY_MANAGER_ROLES.has(staffAuth.session.role))) {
      return NextResponse.json({ success: false, message: "Forbidden." }, { status: 403 });
    }
    const { id } = await params;
    await prisma.inquiry.delete({
      where: { id },
    });

    return NextResponse.json(
      { success: true, message: "Inquiry deleted successfully." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Failed to delete inquiry:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}
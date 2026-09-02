import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { identifier, password } = await req.json();

    const admin = await prisma.staff.findFirst({
      where: {
        OR: [
          { email: identifier.trim().toLowerCase() },
          { employeeId: identifier.trim().toUpperCase() },
        ],
        role: "ADMIN",
      },
    });

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Invalid administrator credentials." },
        { status: 401 }
      );
    }

    const isValid = await bcrypt.compare(password, admin.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { success: false, message: "Invalid password." },
        { status: 401 }
      );
    }

    const cookieStore = await cookies();
    cookieStore.set("admin_session", JSON.stringify({ id: admin.id, role: admin.role }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24, // 1 day
      path: "/",
    });

    return NextResponse.json({ success: true, message: "Authenticated successfully." });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
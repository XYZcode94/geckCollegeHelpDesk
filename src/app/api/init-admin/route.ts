import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const email = "admin@gec.ac.in";
    const employeeId = "ADMIN001";
    const rawPassword = "Admin@Password2026!";

    // 1. Check if already exists
    const existing = await prisma.staff.findFirst({
      where: {
        OR: [{ email }, { employeeId }],
      },
    });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(rawPassword, salt);

    if (existing) {
      await prisma.staff.update({
        where: { id: existing.id },
        data: {
          passwordHash,
          role: "ADMIN",
          status: "ACTIVE",
          mustChangePassword: false,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Existing admin account updated with fresh credentials.",
        credentials: {
          email,
          employeeId,
          password: rawPassword,
        },
      });
    }

    // 2. Create the first admin record
    const admin = await prisma.staff.create({
      data: {
        fullName: "System Super Admin",
        email,
        employeeId,
        department: "Administration",
        designation: "Director / Principal",
        phone: "9876543210",
        passwordHash,
        role: "ADMIN",
        status: "ACTIVE",
        mustChangePassword: false,
      },
    });

    return NextResponse.json({
      success: true,
      message: "First Super Admin created successfully in Neon Postgres!",
      credentials: {
        email,
        employeeId,
        password: rawPassword,
      },
      staff: {
        id: admin.id,
        fullName: admin.fullName,
        role: admin.role,
      },
    });
  } catch (error: any) {
    console.error("Init admin error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
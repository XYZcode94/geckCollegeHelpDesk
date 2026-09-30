import { NextResponse } from "next/server";
import crypto from "node:crypto";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { canManageFaculty } from "@/lib/faculty-authorization";

export async function POST(req: Request) {
  try {
    if (!(await canManageFaculty())) {
      return NextResponse.json({ error: "Administrative authorization required." }, { status: 403 });
    }

    const body = await req.json();
    const { id, fullName, email, designation, departmentId, phone } = body;

    if (
      typeof fullName !== "string" ||
      !fullName.trim() ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof departmentId !== "string" ||
      !departmentId.trim() ||
      (id !== undefined && typeof id !== "string")
    ) {
      return NextResponse.json({ error: "Missing required fields (fullName, email, departmentId)" }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const duplicateEmail = await prisma.staff.findFirst({
      where: {
        email: cleanEmail,
        ...(id ? { id: { not: id } } : {}),
      },
      select: { id: true },
    });
    if (duplicateEmail) {
      return NextResponse.json({ error: "This email is already assigned to another staff account." }, { status: 409 });
    }

    let faculty;
    let initialPassword: string | undefined;
    if (id) {
      const existingStaff = await prisma.staff.findUnique({
        where: { id },
        select: { id: true },
      });
      if (!existingStaff) {
        return NextResponse.json({ error: "Faculty account not found." }, { status: 404 });
      }

      faculty = await prisma.staff.update({
        where: { id },
        data: {
          fullName: fullName.trim(),
          email: cleanEmail,
          designation: typeof designation === "string" && designation.trim() ? designation.trim() : "Assistant Professor",
          primaryDepartmentId: departmentId.trim(),
          phone: typeof phone === "string" && phone.trim() ? phone.trim() : null,
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          employeeId: true,
          designation: true,
          primaryDepartmentId: true,
        },
      });
    } else {
      initialPassword = crypto.randomBytes(24).toString("base64url");
      const passwordHash = await bcrypt.hash(initialPassword, 12);
      faculty = await prisma.staff.create({
        data: {
          fullName: fullName.trim(),
          email: cleanEmail,
          employeeId: `EMP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
          designation: typeof designation === "string" && designation.trim() ? designation.trim() : "Assistant Professor",
          primaryDepartmentId: departmentId.trim(),
          phone: typeof phone === "string" && phone.trim() ? phone.trim() : null,
          passwordHash,
          role: "FACULTY",
          status: "ACTIVE",
          mustChangePassword: true,
          department: "Engineering",
        },
        select: {
          id: true,
          fullName: true,
          email: true,
          employeeId: true,
          designation: true,
          primaryDepartmentId: true,
        },
      });
    }

    return NextResponse.json({
      success: true,
      faculty,
      ...(initialPassword ? { initialPassword } : {}),
    });
  } catch (error: any) {
    console.error("Failed to save faculty:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import * as bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id, fullName, email, designation, departmentId, phone } = body;

    if (!fullName || !email || !departmentId) {
      return NextResponse.json({ error: "Missing required fields (fullName, email, departmentId)" }, { status: 400 });
    }

    // Generate a unique employee ID if creating a new one
    const employeeId = `EMP-${Date.now().toString().slice(-6)}`;

    let savedStaff;
    if (id) {
      // Update existing staff record
      savedStaff = await prisma.staff.update({
        where: { id },
        data: {
          fullName,
          email,
          designation: designation || "Assistant Professor",
          primaryDepartmentId: departmentId,
          phone: phone || null,
        },
      });
    } else {
      // Create new staff record with default hashed password
      const defaultPassword = await bcrypt.hash("Gec@2026", 10);
      savedStaff = await prisma.staff.create({
        data: {
          fullName,
          email,
          employeeId,
          designation: designation || "Assistant Professor",
          primaryDepartmentId: departmentId,
          phone: phone || null,
          passwordHash: defaultPassword,
          role: "FACULTY",
          status: "ACTIVE",
          department: "Engineering", // Fallback string field matching your schema
        },
      });
    }

    return NextResponse.json({ success: true, faculty: savedStaff });
  } catch (error: any) {
    console.error("Failed to save faculty:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
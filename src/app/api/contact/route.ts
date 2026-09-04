import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { fullName, email, department, subject, message } = body;

    const trimmedName = typeof fullName === "string" ? fullName.trim() : "";
    const trimmedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const trimmedDept = typeof department === "string" ? department.trim() : "";
    const trimmedSubject = typeof subject === "string" ? subject.trim() : "";
    const trimmedMessage = typeof message === "string" ? message.trim() : "";

    if (!trimmedName || !trimmedEmail || !trimmedDept || !trimmedSubject || !trimmedMessage) {
      return NextResponse.json(
        { success: false, message: "All fields are required." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (trimmedMessage.length < 10) {
      return NextResponse.json(
        { success: false, message: "Inquiry details must be at least 10 characters." },
        { status: 400 }
      );
    }

    const inquiry = await prisma.inquiry.create({
      data: {
        fullName: trimmedName,
        email: trimmedEmail,
        department: trimmedDept,
        subject: trimmedSubject,
        message: trimmedMessage,
        status: "PENDING",
      },
    });

    return NextResponse.json(
      { success: true, message: "Inquiry submitted successfully.", data: inquiry },
      { status: 201 }
    );
  } catch (error) {
    console.error("Failed to store inquiry:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    // Restrict read access to authorized administrative and departmental staff
    const auth = await getAuthorizedStaff();
    const allowedRoles = [
      "ADMIN",
      "REGISTRAR",
      "CLERK",
      "DEAN",
      "HOD",
      "WARDEN",
      "HOSTEL_INCHARGE",
      "MESS_INCHARGE",
      "ACCOUNTANT",
    ];

    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access to inquiry logs." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const department = searchParams.get("department");
    const status = searchParams.get("status");

    const where: { department?: string; status?: string } = {};

    if (department && department !== "ALL") {
      where.department = department;
    }

    if (status && status !== "ALL") {
      where.status = status;
    }

    const inquiries = await prisma.inquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: inquiries }, { status: 200 });
  } catch (error) {
    console.error("Failed to fetch inquiries:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error." },
      { status: 500 }
    );
  }
}
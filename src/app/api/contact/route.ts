import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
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

    // Supports either ContactInquiry or Inquiry model dynamically
    const client = prisma as any;
    const delegate = client.contactInquiry || client.inquiry;

    const inquiry = await delegate.create({
      data: {
        fullName: trimmedName,
        email: trimmedEmail,
        department: trimmedDept,
        subject: trimmedSubject,
        message: trimmedMessage,
        status: "PENDING",
      },
    });

    const ticketId = inquiry.id.slice(-6).toUpperCase();

    return NextResponse.json(
      {
        success: true,
        message: `Your inquiry has been logged under ticket #${ticketId}. The ${trimmedDept} division has been notified.`,
        data: inquiry,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Public Contact Submission Error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error. Please try again." },
      { status: 500 }
    );
  }
}
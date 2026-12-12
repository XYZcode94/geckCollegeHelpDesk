import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { DEPARTMENTS } from "@/data/departments";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [dbDepts, pageConfig] = await Promise.all([
      prisma.department
        .findMany({
          select: { code: true, name: true },
          orderBy: { code: "asc" },
        })
        .catch(() => []),
      prisma.contactPageConfig
        .findUnique({ where: { id: "default" } })
        .catch(() => null),
    ]);

    const departments =
      dbDepts.length > 0
        ? dbDepts
        : Object.values(DEPARTMENTS).map(({ code, name }) => ({ code, name }));

    return NextResponse.json({
      success: true,
      departments,
      config: {
        campusAddress:
          pageConfig?.campusAddress ||
          "Govt. Engineering College Kishanganj, Mahesh Bathna, Bihar 855107",
        officeHours:
          pageConfig?.officeHours ||
          "Monday to Friday: 09:00 AM – 05:00 PM IST (Excludes State Holidays)",
        officialEmail:
          pageConfig?.officialEmail || "registrar@geckishanganj.ac.in",
        coordinatesText:
          pageConfig?.coordinatesText || "COORD: 26.1489° N, 87.9391° E",
        emergencyHelplines: Array.isArray(pageConfig?.emergencyHelplines)
          ? pageConfig.emergencyHelplines
          : [],
      },
    });
  } catch (error) {
    console.error("Public Contact GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load contact configuration." },
      { status: 500 }
    );
  }
}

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
        message: `Your inquiry has been logged under ticket #${ticketId}.`,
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
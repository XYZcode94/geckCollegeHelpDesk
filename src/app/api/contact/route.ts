import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";
import { enforceTurnstile } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [departments, pageConfig] = await Promise.all([
      prisma.department.findMany({
        select: { code: true, name: true },
        orderBy: { code: "asc" },
      }),
      prisma.contactPageConfig
        .findUnique({ where: { id: "default" } })
        .catch(() => null),
    ]);

    return NextResponse.json({
      success: true,
      departments,
      config: pageConfig
        ? {
            campusAddress: pageConfig.campusAddress,
            officeHours: pageConfig.officeHours,
            officialEmail: pageConfig.officialEmail,
            mapEmbedUrl: pageConfig.mapEmbedUrl,
            coordinatesText: pageConfig.coordinatesText,
            emergencyHelplines: Array.isArray(pageConfig.emergencyHelplines)
              ? pageConfig.emergencyHelplines
              : [],
          }
        : null,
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
    const ipLimit = await enforceRateLimit("contactSubmitIp", getClientIp(req));
    if (!ipLimit.success) {
      return rateLimitResponse(
        ipLimit,
        "Too many inquiries submitted. Please wait before submitting another."
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { success: false, message: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const captchaError = await enforceTurnstile(req, (body as Record<string, unknown>).turnstileToken, "contact_submit");
    if (captchaError) return captchaError;
    const { fullName, email, department, subject, message } = body as Record<string, unknown>;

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

    if (trimmedName.length > 100 || trimmedDept.length > 100 || trimmedSubject.length > 200 || trimmedMessage.length > 2000) {
      return NextResponse.json(
        { success: false, message: "One or more fields exceed maximum allowed length." },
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

    const client = prisma as unknown as {
      contactInquiry?: {
        create: (args: {
          data: {
            fullName: string;
            email: string;
            department: string;
            subject: string;
            message: string;
            status: string;
          };
        }) => Promise<{ id: string }>;
      };
      inquiry: {
        create: (args: {
          data: {
            fullName: string;
            email: string;
            department: string;
            subject: string;
            message: string;
            status: string;
          };
        }) => Promise<{ id: string }>;
      };
    };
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

    return NextResponse.json(
      {
        success: true,
        message: "Your inquiry has been submitted to the official GECK Helpdesk.",
        ticketId: inquiry.id,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Public Contact API Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to log inquiry. Please try again later." },
      { status: 500 }
    );
  }
}

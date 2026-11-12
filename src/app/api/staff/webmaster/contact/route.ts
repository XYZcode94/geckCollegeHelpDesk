import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

const ALLOWED_ROLES = ["WEBMASTER", "ADMIN", "SUPER_ADMIN", "REGISTRAR"];

async function checkStaffAuth() {
  const auth = await getAuthorizedStaff();
  if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
    return null;
  }
  return auth;
}

function getInquiryDelegate() {
  const client = prisma as any;
  return client.contactInquiry || client.inquiry;
}

export async function GET() {
  try {
    const auth = await checkStaffAuth();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const delegate = getInquiryDelegate();
    const [inquiries, config] = await Promise.all([
      delegate.findMany({
        orderBy: { createdAt: "desc" },
      }),
      prisma.contactPageConfig.findUnique({
        where: { id: "default" },
      }),
    ]);

    return NextResponse.json({ success: true, inquiries, config }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Contact GET Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const auth = await checkStaffAuth();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { campusAddress, officeHours, officialEmail, mapEmbedUrl, coordinatesText, emergencyHelplines } = body;

    const updated = await prisma.contactPageConfig.upsert({
      where: { id: "default" },
      update: {
        campusAddress: campusAddress !== undefined ? String(campusAddress).trim() : undefined,
        officeHours: officeHours !== undefined ? String(officeHours).trim() : undefined,
        officialEmail: officialEmail !== undefined ? String(officialEmail).trim() : undefined,
        mapEmbedUrl: mapEmbedUrl !== undefined ? String(mapEmbedUrl).trim() : undefined,
        coordinatesText: coordinatesText !== undefined ? String(coordinatesText).trim() : undefined,
        emergencyHelplines: emergencyHelplines !== undefined ? emergencyHelplines : undefined,
      },
      create: {
        id: "default",
        campusAddress: campusAddress?.trim() || "Govt. Engineering College Kishanganj, Mahesh Bathana, Bihar 855107",
        officeHours: officeHours?.trim() || "Monday to Friday: 09:00 AM – 05:00 PM IST (Excludes State Holidays)",
        officialEmail: officialEmail?.trim() || "registrar@geckishanganj.ac.in",
        mapEmbedUrl: mapEmbedUrl?.trim() || "https://www.google.com/maps/embed?pb=...",
        coordinatesText: coordinatesText?.trim() || "COORD: 26.1489° N, 87.9391° E",
        emergencyHelplines: Array.isArray(emergencyHelplines) ? emergencyHelplines : [],
      },
    });

    return NextResponse.json({ success: true, config: updated }, { status: 200 });
  } catch (error) {
    console.error("Webmaster Contact PUT Error:", error);
    return NextResponse.json({ success: false, message: "Failed to update page settings." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await checkStaffAuth();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Inquiry ID is required." }, { status: 400 });
    }

    const body = await req.json();
    const delegate = getInquiryDelegate();

    const updated = await delegate.update({
      where: { id },
      data: {
        status: body.status ? String(body.status).toUpperCase() : undefined,
        adminNote: body.adminNote !== undefined ? String(body.adminNote).trim() : undefined,
      },
    });

    return NextResponse.json({ success: true, inquiry: updated }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Failed to update ticket." }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const auth = await checkStaffAuth();
    if (!auth) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Inquiry ID is required." }, { status: 400 });
    }

    const delegate = getInquiryDelegate();
    await delegate.delete({ where: { id } });

    return NextResponse.json({ success: true, message: "Inquiry deleted." }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Failed to delete inquiry." }, { status: 500 });
  }
}
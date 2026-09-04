import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowed = ["GUARD", "OTHER", "STAFF", "REGISTRAR", "DEAN", "ADMIN"];
    if (!auth || !allowed.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const incidents = await prisma.securityIncident.findMany({
      include: {
        reportedBy: { select: { fullName: true, designation: true, role: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: incidents });
  } catch (error) {
    console.error("Incidents GET Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowed = ["GUARD", "OTHER", "STAFF", "ADMIN"];
    if (!auth || !allowed.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { title, location, severity, description } = body;

    if (!title || !location || !description) {
      return NextResponse.json({ success: false, message: "Missing required incident fields." }, { status: 400 });
    }

    const incidentNumber = `SEC-${Date.now().toString().slice(-6)}`;

    const incident = await prisma.securityIncident.create({
      data: {
        incidentNumber,
        title: title.trim(),
        location: location.trim(),
        severity: severity || "MEDIUM",
        description: description.trim(),
        reportedById: auth.session.staffId,
        status: "OPEN",
      },
    });

    return NextResponse.json({ success: true, message: "Security incident logged.", data: incident }, { status: 201 });
  } catch (error) {
    console.error("Incidents POST Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
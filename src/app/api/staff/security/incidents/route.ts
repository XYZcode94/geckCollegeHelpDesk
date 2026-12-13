import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import crypto from "crypto";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowed = ["GUARD", "OTHER", "STAFF", "REGISTRAR", "DEAN", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowed.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const incidents = await prisma.securityIncident.findMany({
      include: {
        reportedBy: { select: { id: true, fullName: true, designation: true, role: true } },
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
    const allowed = ["GUARD", "OTHER", "STAFF", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowed.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { title, location, severity, description } = body;

    if (!title?.trim() || !location?.trim() || !description?.trim()) {
      return NextResponse.json(
        { success: false, message: "Title, location, and description are required." },
        { status: 400 }
      );
    }

    const staffId = auth.session.staffId || auth.session.id;
    const entropy = crypto.randomBytes(3).toString("hex").toUpperCase();
    const incidentNumber = `SEC-2026-${entropy}`;

    const validSeverity = ["LOW", "MEDIUM", "HIGH", "CRITICAL"].includes(String(severity).toUpperCase())
      ? String(severity).toUpperCase()
      : "MEDIUM";

    const incident = await prisma.securityIncident.create({
      data: {
        incidentNumber,
        title: title.trim(),
        location: location.trim(),
        severity: validSeverity,
        description: description.trim(),
        reportedById: staffId,
        status: "OPEN",
      },
      include: {
        reportedBy: { select: { fullName: true, designation: true, role: true } },
      },
    });

    return NextResponse.json(
      { success: true, message: "Security incident logged successfully.", data: incident },
      { status: 201 }
    );
  } catch (error) {
    console.error("Incidents POST Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowed = ["GUARD", "OTHER", "STAFF", "REGISTRAR", "DEAN", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowed.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const { id, status, actionTaken } = body || {};

    if (!id || !status) {
      return NextResponse.json(
        { success: false, message: "Incident id and status are required." },
        { status: 400 }
      );
    }

    const validStatus = ["OPEN", "INVESTIGATING", "RESOLVED", "CLOSED"].includes(
      String(status).toUpperCase()
    )
      ? String(status).toUpperCase()
      : "OPEN";

    const updated = await prisma.securityIncident.update({
      where: { id: String(id) },
      data: {
        status: validStatus,
        ...(actionTaken !== undefined ? { actionTaken: String(actionTaken).trim() || null } : {}),
      },
      include: {
        reportedBy: { select: { id: true, fullName: true, designation: true, role: true } },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Incident status updated successfully.",
      data: updated,
    });
  } catch (error) {
    console.error("Incidents PATCH Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
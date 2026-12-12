import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { VisitorStatus } from "@prisma/client";

export async function GET(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowed = ["GUARD", "OTHER", "STAFF", "REGISTRAR", "DEAN", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowed.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "ALL";
    const query = searchParams.get("query")?.trim();

    const where: any = {};
    if (status !== "ALL" && Object.values(VisitorStatus).includes(status as VisitorStatus)) {
      where.status = status as VisitorStatus;
    }

    if (query) {
      where.OR = [
        { visitorName: { contains: query, mode: "insensitive" } },
        { visitorPhone: { contains: query, mode: "insensitive" } },
        { whomToMeet: { contains: query, mode: "insensitive" } },
        { vehicleNumber: { contains: query, mode: "insensitive" } },
      ];
    }

    const visitors = await prisma.visitorLog.findMany({
      where,
      orderBy: { entryTime: "desc" },
    });

    return NextResponse.json({ success: true, data: visitors });
  } catch (error) {
    console.error("Visitors GET Error:", error);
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
    const {
      visitorName,
      visitorPhone,
      purpose,
      whomToMeet,
      idProofType,
      idProofNumber,
      vehicleNumber,
      gateNumber,
    } = body;

    if (!visitorName?.trim() || !visitorPhone?.trim() || !purpose?.trim() || !whomToMeet?.trim()) {
      return NextResponse.json(
        { success: false, message: "Visitor name, phone, purpose, and host contact are required." },
        { status: 400 }
      );
    }

    const staffId = auth.session.staffId || auth.session.id;

    const newLog = await prisma.visitorLog.create({
      data: {
        visitorName: visitorName.trim(),
        visitorPhone: visitorPhone.trim(),
        purpose: purpose.trim(),
        whomToMeet: whomToMeet.trim(),
        idProofType: idProofType?.trim() || null,
        idProofNumber: idProofNumber?.trim() || null,
        vehicleNumber: vehicleNumber?.trim().toUpperCase() || null,
        gateNumber: gateNumber?.trim() || "MAIN_GATE",
        status: VisitorStatus.INSIDE,
        recordedById: staffId,
      },
    });

    return NextResponse.json(
      { success: true, message: "Visitor entry logged.", data: newLog },
      { status: 201 }
    );
  } catch (error) {
    console.error("Visitors POST Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowed = ["GUARD", "OTHER", "STAFF", "ADMIN", "SUPER_ADMIN"];
    if (!auth || !allowed.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { logId, remarks } = body;

    if (!logId) {
      return NextResponse.json({ success: false, message: "Log ID is required." }, { status: 400 });
    }

    const updated = await prisma.visitorLog.update({
      where: { id: logId },
      data: {
        status: VisitorStatus.CHECKED_OUT,
        exitTime: new Date(),
        remarks: remarks?.trim() || undefined,
      },
    });

    return NextResponse.json({ success: true, message: "Visitor checked out.", data: updated });
  } catch (error) {
    console.error("Visitors PATCH Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { FeeType, PaymentStatus } from "@prisma/client";

export async function GET(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["ACCOUNTANT", "ACCOUNTANT_CLERK", "CLERK", "REGISTRAR", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query")?.trim();
    const status = searchParams.get("status");

    const where: any = {};
    if (status && status !== "ALL" && Object.values(PaymentStatus).includes(status as PaymentStatus)) {
      where.status = status as PaymentStatus;
    }

    if (query) {
      where.OR = [
        { receiptNumber: { contains: query, mode: "insensitive" } },
        { student: { fullName: { contains: query, mode: "insensitive" } } },
        { student: { rollNo: { contains: query, mode: "insensitive" } } },
      ];
    }

    const records = await prisma.feeRecord.findMany({
      where,
      include: {
        student: { select: { fullName: true, rollNo: true, department: true, currentSemester: true } },
      },
      orderBy: { dueDate: "asc" },
    });

    return NextResponse.json({ success: true, data: records });
  } catch (error) {
    console.error("Accounts Dues GET Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["ACCOUNTANT", "ACCOUNTANT_CLERK", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { rollNo, feeType, semester, academicYear, totalAmount, dueDate } = body;

    if (!rollNo || !feeType || !totalAmount || !dueDate) {
      return NextResponse.json({ success: false, message: "Missing required fee details." }, { status: 400 });
    }

    const student = await prisma.student.findUnique({
      where: { rollNo: String(rollNo).trim().toUpperCase() },
    });

    if (!student) {
      return NextResponse.json({ success: false, message: "Student with this roll number not found." }, { status: 404 });
    }

    const amount = Number(totalAmount);
    const newRecord = await prisma.feeRecord.create({
      data: {
        studentId: student.id,
        feeType: feeType as FeeType,
        semester: Number(semester) || student.currentSemester,
        academicYear: academicYear || student.academicYear,
        totalAmount: amount,
        dueAmount: amount,
        paidAmount: 0,
        dueDate: new Date(dueDate),
        status: PaymentStatus.PENDING,
      },
    });

    return NextResponse.json({ success: true, message: "Fee bill generated successfully.", data: newRecord });
  } catch (error) {
    console.error("Accounts Fee Generate Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["ACCOUNTANT", "ACCOUNTANT_CLERK", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { recordId, paymentAmount, paymentMode, remarks } = body;

    if (!recordId || !paymentAmount) {
      return NextResponse.json({ success: false, message: "Record ID and payment amount required." }, { status: 400 });
    }

    const existing = await prisma.feeRecord.findUnique({ where: { id: recordId } });
    if (!existing) {
      return NextResponse.json({ success: false, message: "Fee record not found." }, { status: 404 });
    }

    const newPaidAmount = existing.paidAmount + Number(paymentAmount);
    const remainingDue = Math.max(0, existing.totalAmount - newPaidAmount);
    const newStatus: PaymentStatus = remainingDue === 0 ? PaymentStatus.PAID : PaymentStatus.PARTIAL;

    const receiptNum = existing.receiptNumber || `REC-${Date.now().toString().slice(-6)}`;

    const updated = await prisma.feeRecord.update({
      where: { id: recordId },
      data: {
        paidAmount: newPaidAmount,
        dueAmount: remainingDue,
        status: newStatus,
        receiptNumber: receiptNum,
        paymentDate: new Date(),
        paymentMode: paymentMode || "CASH_COUNTER",
        remarks: remarks || existing.remarks,
      },
    });

    return NextResponse.json({ success: true, message: "Payment recorded successfully.", data: updated });
  } catch (error) {
    console.error("Accounts Payment PATCH Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
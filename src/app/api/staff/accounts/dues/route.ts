import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { FeeType, PaymentStatus } from "@prisma/client";
import crypto from "crypto";

const ALLOWED_VIEW_ROLES = ["ACCOUNTANT", "ACCOUNTANT_CLERK", "CLERK", "REGISTRAR", "ADMIN", "SUPER_ADMIN"];
const ALLOWED_MUTATE_ROLES = ["ACCOUNTANT", "ACCOUNTANT_CLERK", "ADMIN", "SUPER_ADMIN"];

function generateReceiptNumber(): string {
  const year = new Date().getFullYear();
  const entropy = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `REC-${year}-${entropy}`;
}

export async function GET(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_VIEW_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query")?.trim();
    const status = searchParams.get("status")?.toUpperCase();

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
        student: { select: { id: true, fullName: true, rollNo: true, department: true, currentSemester: true } },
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
    if (!auth || !ALLOWED_MUTATE_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { rollNo, feeType, semester, academicYear, totalAmount, dueDate } = body;

    if (!rollNo?.trim() || !feeType || totalAmount === undefined || !dueDate) {
      return NextResponse.json({ success: false, message: "Missing required fee details." }, { status: 400 });
    }

    const normalizedFeeType = String(feeType).toUpperCase() as FeeType;
    if (!Object.values(FeeType).includes(normalizedFeeType)) {
      return NextResponse.json(
        { success: false, message: `Invalid fee type: ${feeType}. Expected one of: ${Object.values(FeeType).join(", ")}` },
        { status: 400 }
      );
    }

    const amount = Number(totalAmount);
    if (isNaN(amount) || amount <= 0) {
      return NextResponse.json({ success: false, message: "Total amount must be a positive number." }, { status: 400 });
    }

    const parsedDueDate = new Date(dueDate);
    if (isNaN(parsedDueDate.getTime())) {
      return NextResponse.json({ success: false, message: "Invalid due date format." }, { status: 400 });
    }

    const student = await prisma.student.findUnique({
      where: { rollNo: String(rollNo).trim().toUpperCase() },
      select: { id: true, currentSemester: true, academicYear: true, status: true },
    });

    if (!student || student.status !== "ACTIVE") {
      return NextResponse.json({ success: false, message: "Active student with this roll number not found." }, { status: 404 });
    }

    const newRecord = await prisma.feeRecord.create({
      data: {
        studentId: student.id,
        feeType: normalizedFeeType,
        semester: Number(semester) || student.currentSemester,
        academicYear: academicYear?.trim() || student.academicYear,
        totalAmount: amount,
        dueAmount: amount,
        paidAmount: 0,
        dueDate: parsedDueDate,
        status: PaymentStatus.PENDING,
      },
    });

    return NextResponse.json(
      { success: true, message: "Fee bill generated successfully.", data: newRecord },
      { status: 201 }
    );
  } catch (error) {
    console.error("Accounts Fee Generate Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_MUTATE_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { recordId, paymentAmount, paymentMode, remarks } = body;

    if (!recordId || paymentAmount === undefined) {
      return NextResponse.json({ success: false, message: "Record ID and payment amount are required." }, { status: 400 });
    }

    const paying = Number(paymentAmount);
    if (isNaN(paying) || paying <= 0) {
      return NextResponse.json({ success: false, message: "Payment amount must be greater than zero." }, { status: 400 });
    }

    // Atomic payment execution preventing overpayments and race conditions
    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.feeRecord.findUnique({
        where: { id: recordId },
      });

      if (!existing) {
        throw new Error("NOT_FOUND");
      }

      if (existing.dueAmount <= 0 || existing.status === PaymentStatus.PAID) {
        throw new Error("ALREADY_SETTLED");
      }

      if (paying > existing.dueAmount) {
        throw new Error(`OVERPAYMENT: Maximum payable amount is ₹${existing.dueAmount.toFixed(2)}.`);
      }

      const newPaidAmount = existing.paidAmount + paying;
      const remainingDue = Math.max(0, existing.totalAmount - newPaidAmount);
      const newStatus: PaymentStatus = remainingDue === 0 ? PaymentStatus.PAID : PaymentStatus.PARTIAL;
      const receiptNum = existing.receiptNumber || generateReceiptNumber();

      return await tx.feeRecord.update({
        where: { id: recordId },
        data: {
          paidAmount: newPaidAmount,
          dueAmount: remainingDue,
          status: newStatus,
          receiptNumber: receiptNum,
          paymentDate: new Date(),
          paymentMode: paymentMode?.trim() || "CASH_COUNTER",
          remarks: remarks !== undefined ? String(remarks).trim() : existing.remarks,
        },
      });
    });

    return NextResponse.json({ success: true, message: "Payment recorded successfully.", data: updated });
  } catch (error: any) {
    console.error("Accounts Payment PATCH Error:", error);
    if (error?.message === "NOT_FOUND") {
      return NextResponse.json({ success: false, message: "Fee record not found." }, { status: 404 });
    }
    if (error?.message === "ALREADY_SETTLED") {
      return NextResponse.json({ success: false, message: "This fee record has already been settled in full." }, { status: 400 });
    }
    if (error?.message?.startsWith("OVERPAYMENT")) {
      return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
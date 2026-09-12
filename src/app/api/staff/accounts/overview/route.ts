import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { GrievanceStatus, PaymentStatus } from "@prisma/client";

const ALLOWED_ROLES = ["ACCOUNTANT", "ACCOUNTANT_CLERK", "CLERK", "REGISTRAR", "ADMIN", "SUPER_ADMIN"];

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const [
      totalCollectedAgg,
      totalPendingDuesAgg,
      overdueRecordsCount,
      pendingScholarshipsCount,
      pendingFeeTickets,
      recentTransactions,
    ] = await Promise.all([
      prisma.feeRecord.aggregate({ _sum: { paidAmount: true } }),
      prisma.feeRecord.aggregate({
        _sum: { dueAmount: true },
        where: {
          status: {
            in: [PaymentStatus.PENDING, PaymentStatus.PARTIAL, PaymentStatus.OVERDUE],
          },
        },
      }),
      prisma.feeRecord.count({ where: { status: PaymentStatus.OVERDUE } }),
      prisma.scholarshipApplication.count({ where: { status: "APPLIED" } }),
      prisma.grievanceTicket.count({
        where: {
          OR: [
            { category: "ADMINISTRATIVE", subcategory: { contains: "Fee", mode: "insensitive" } },
            { description: { contains: "Fee", mode: "insensitive" } },
            { description: { contains: "Dues", mode: "insensitive" } },
            { description: { contains: "Scholarship", mode: "insensitive" } },
          ],
          status: { in: [GrievanceStatus.PENDING, GrievanceStatus.IN_PROGRESS] },
        },
      }),
      prisma.feeRecord.findMany({
        include: {
          student: { select: { fullName: true, rollNo: true, department: true } },
        },
        orderBy: { updatedAt: "desc" },
        take: 6,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        metrics: {
          totalCollected: totalCollectedAgg._sum.paidAmount || 0,
          totalOutstandingDues: totalPendingDuesAgg._sum.dueAmount || 0,
          overdueRecordsCount,
          pendingScholarshipsCount,
          pendingFeeTickets,
        },
        recentTransactions,
      },
    });
  } catch (error) {
    console.error("Accounts Overview API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    const allowedRoles = ["ACCOUNTANT", "ACCOUNTANT_CLERK", "CLERK", "REGISTRAR", "ADMIN"];
    if (!auth || !allowedRoles.includes(auth.session.role)) {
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
        where: { status: { in: ["PENDING", "PARTIAL", "OVERDUE"] } },
      }),
      prisma.feeRecord.count({ where: { status: "OVERDUE" } }),
      prisma.scholarshipApplication.count({ where: { status: "APPLIED" } }),
      prisma.grievanceTicket.count({
        where: {
          OR: [
            { category: "ADMINISTRATIVE", subcategory: { contains: "Fee", mode: "insensitive" } },
            { description: { contains: "Fee", mode: "insensitive" } },
            { description: { contains: "Dues", mode: "insensitive" } },
            { description: { contains: "Scholarship", mode: "insensitive" } },
          ],
          status: { in: ["PENDING", "IN_PROGRESS"] },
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
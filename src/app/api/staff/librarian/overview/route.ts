import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

const ALLOWED_ROLES = ["LIBRARIAN", "ADMIN", "SUPER_ADMIN"];

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const staffId = auth.session.staffId || auth.session.id;

    const [
      totalBooks,
      issuedTransactions,
      overdueTransactions,
      pendingTickets,
      recentTransactions,
      recentTickets,
    ] = await Promise.all([
      prisma.libraryBook.count(),
      prisma.bookTransaction.count({ where: { status: "ISSUED" } }),
      prisma.bookTransaction.count({
        where: {
          status: "ISSUED",
          dueDate: { lt: new Date() },
        },
      }),
      prisma.grievanceTicket.count({
        where: {
          OR: [
            { category: "LIBRARY" },
            { subcategory: { contains: "Book", mode: "insensitive" } },
            { description: { contains: "Library", mode: "insensitive" } },
            { assignedTo: staffId },
          ],
          status: { in: ["PENDING", "IN_PROGRESS"] },
        },
      }),
      prisma.bookTransaction.findMany({
        include: {
          book: { select: { title: true, isbn: true } },
          student: { select: { fullName: true, rollNo: true } },
        },
        orderBy: { issuedDate: "desc" },
        take: 5,
      }),
      prisma.grievanceTicket.findMany({
        where: {
          OR: [
            { category: "LIBRARY" },
            { subcategory: { contains: "Book", mode: "insensitive" } },
            { description: { contains: "Library", mode: "insensitive" } },
            { assignedTo: staffId },
          ],
        },
        include: {
          history: {
            orderBy: { createdAt: "desc" },
            take: 3,
          },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        metrics: {
          totalTitles: totalBooks,
          activeIssues: issuedTransactions,
          overdueIssues: overdueTransactions,
          pendingTicketsCount: pendingTickets,
        },
        recentTransactions,
        recentTickets,
      },
    });
  } catch (error) {
    console.error("Librarian Overview API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getStudentSession } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const session = await getStudentSession(request);

    if (!session || !session.studentId) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const studentId = session.studentId;
    const now = new Date();

    const [student, activeGrievancesCount, resolvedGrievancesCount, recentTickets, activeBookIssues, recentBookTransactions] =
      await Promise.all([
        prisma.student.findUnique({
          where: { id: studentId },
          select: {
            id: true,
            fullName: true,
            rollNo: true,
            email: true,
            phone: true,
            gender: true,
            department: true,
            currentSemester: true,
            residenceType: true,
            hostelName: true,
            roomNumber: true,
            house: true,
            status: true,
            profileImage: true,
            verificationStatus: true,
            verificationNote: true,
            verificationFlaggedFields: true,
          },
        }),
        prisma.grievanceTicket.count({
          where: {
            studentId,
            status: { in: ["PENDING", "IN_PROGRESS"] },
          },
        }),
        prisma.grievanceTicket.count({
          where: {
            studentId,
            status: "RESOLVED",
          },
        }),
        prisma.grievanceTicket.findMany({
          where: { studentId },
          include: {
            assignedStaff: {
              select: {
                fullName: true,
                designation: true,
                role: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 4,
        }),
        prisma.bookTransaction.count({
          where: {
            studentId,
            status: "ISSUED",
          },
        }),
        prisma.bookTransaction.findMany({
          where: { studentId },
          include: {
            book: {
              select: {
                title: true,
                isbn: true,
                author: true,
              },
            },
          },
          orderBy: { createdAt: "desc" },
          take: 4,
        }),
      ]);

    if (!student) {
      return NextResponse.json({ success: false, message: "Student record not found." }, { status: 404 });
    }

    const overdueBookIssues = recentBookTransactions.filter(
      (tx) => tx.status === "ISSUED" && new Date(tx.dueDate) < now
    ).length;

    return NextResponse.json({
      success: true,
      data: {
        student,
        metrics: {
          activeGrievancesCount,
          resolvedGrievancesCount,
          activeBookIssues,
          overdueBookIssues,
        },
        recentTickets: recentTickets.map((t) => ({
          id: t.id,
          ticketNumber: t.ticketNumber,
          category: t.category,
          subcategory: t.subcategory,
          urgency: t.urgency,
          status: t.status,
          description: t.description,
          adminRemarks: t.adminRemarks,
          createdAt: t.createdAt.toISOString(),
          assignedStaff: t.assignedStaff,
        })),
        recentTransactions: recentBookTransactions.map((tx) => ({
          id: tx.id,
          bookTitle: tx.book.title,
          isbn: tx.book.isbn,
          author: tx.book.author,
          issuedDate: tx.createdAt.toISOString(),
          dueDate: tx.dueDate.toISOString(),
          status: tx.status,
          fineAmount: tx.fineAmount,
        })),
      },
    });
  } catch (error) {
    console.error("Student Dashboard Overview Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
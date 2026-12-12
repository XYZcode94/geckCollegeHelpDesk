import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getStudentSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await getStudentSession(request);
    if (!session || !session.studentId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const [feeRecords, scholarships, bookLoans] = await Promise.all([
      prisma.feeRecord.findMany({
        where: { studentId: session.studentId },
        orderBy: [{ dueDate: "desc" }, { createdAt: "desc" }],
      }),
      prisma.scholarshipApplication.findMany({
        where: { studentId: session.studentId },
        orderBy: { createdAt: "desc" },
      }),
      prisma.bookTransaction.findMany({
        where: { studentId: session.studentId },
        include: {
          book: {
            select: {
              id: true,
              isbn: true,
              title: true,
              author: true,
              publisher: true,
              edition: true,
            },
          },
        },
        orderBy: { issuedDate: "desc" },
      }),
    ]);

    return NextResponse.json({
      success: true,
      feeRecords: feeRecords.map((f) => ({
        ...f,
        dueDate: f.dueDate.toISOString(),
        paymentDate: f.paymentDate ? f.paymentDate.toISOString() : null,
        createdAt: f.createdAt.toISOString(),
        updatedAt: f.updatedAt.toISOString(),
      })),
      scholarships: scholarships.map((s) => ({
        ...s,
        sanctionDate: s.sanctionDate ? s.sanctionDate.toISOString() : null,
        disbursedDate: s.disbursedDate ? s.disbursedDate.toISOString() : null,
        createdAt: s.createdAt.toISOString(),
        updatedAt: s.updatedAt.toISOString(),
      })),
      bookLoans: bookLoans.map((tx) => ({
        ...tx,
        issuedDate: tx.issuedDate.toISOString(),
        dueDate: tx.dueDate.toISOString(),
        returnDate: tx.returnDate ? tx.returnDate.toISOString() : null,
        createdAt: tx.createdAt.toISOString(),
        updatedAt: tx.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("Student Dues GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch dues and library records." },
      { status: 500 }
    );
  }
}

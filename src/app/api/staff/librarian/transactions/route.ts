import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { BookStatus } from "@prisma/client";

const ALLOWED_ROLES = ["LIBRARIAN", "ADMIN", "SUPER_ADMIN"];
const DAILY_FINE_RATE = 5.0; // ₹5 per day overdue

export async function GET(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const statusParam = searchParams.get("status")?.toUpperCase();

    const where =
      statusParam && statusParam !== "ALL"
        ? { status: statusParam }
        : {};

    const transactions = await prisma.bookTransaction.findMany({
      where,
      include: {
        book: { select: { id: true, title: true, isbn: true, author: true } },
        student: { select: { id: true, fullName: true, rollNo: true, department: true } },
      },
      orderBy: { issuedDate: "desc" },
      take: 100,
    });

    return NextResponse.json({ success: true, data: transactions });
  } catch (error) {
    console.error("Librarian Transactions GET Error:", error);
    return NextResponse.json({ success: false, message: "Failed to load circulation history." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { bookId, rollNumber, days = 14 } = body;

    if (!bookId || !rollNumber) {
      return NextResponse.json(
        { success: false, message: "Book ID and Student Roll Number are required." },
        { status: 400 }
      );
    }

    // 1. Verify student exists
    const student = await prisma.student.findUnique({
      where: { rollNo: String(rollNumber).trim().toUpperCase() },
      select: { id: true, fullName: true, status: true },
    });

    if (!student || student.status !== "ACTIVE") {
      return NextResponse.json(
        { success: false, message: "Active student with this Roll Number not found." },
        { status: 404 }
      );
    }

    // 2. Verify book availability
    const book = await prisma.libraryBook.findUnique({
      where: { id: bookId },
      select: { id: true, availableCopies: true, totalCopies: true },
    });

    if (!book || book.availableCopies <= 0) {
      return NextResponse.json(
        { success: false, message: "Book is currently out of stock or unavailable." },
        { status: 400 }
      );
    }

    const loanDuration = Math.max(1, Number(days) || 14);
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + loanDuration);

    // 3. Issue book and decrement available copies atomically
    const transaction = await prisma.$transaction(async (tx) => {
      const newTransaction = await tx.bookTransaction.create({
        data: {
          bookId: book.id,
          studentId: student.id,
          dueDate,
          status: "ISSUED",
        },
      });

      const nextAvailable = book.availableCopies - 1;
      await tx.libraryBook.update({
        where: { id: book.id },
        data: {
          availableCopies: nextAvailable,
          status: nextAvailable <= 0 ? BookStatus.ISSUED : BookStatus.AVAILABLE,
        },
      });

      return newTransaction;
    });

    return NextResponse.json({
      success: true,
      message: `Book issued to ${student.fullName} until ${dueDate.toLocaleDateString()}.`,
      data: transaction,
    });
  } catch (error) {
    console.error("Book Issue Error:", error);
    return NextResponse.json({ success: false, message: "Failed to issue book." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { transactionId } = body;

    if (!transactionId) {
      return NextResponse.json(
        { success: false, message: "Transaction ID is required." },
        { status: 400 }
      );
    }

    const transaction = await prisma.bookTransaction.findUnique({
      where: { id: transactionId },
      include: { book: { select: { id: true, availableCopies: true, totalCopies: true } } },
    });

    if (!transaction || transaction.status === "RETURNED") {
      return NextResponse.json(
        { success: false, message: "Transaction not found or book already returned." },
        { status: 400 }
      );
    }

    const now = new Date();
    let fineAmount = 0.0;

    // Calculate fine if returned past due date
    if (now > transaction.dueDate) {
      const diffTime = Math.abs(now.getTime() - transaction.dueDate.getTime());
      const overdueDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      fineAmount = overdueDays * DAILY_FINE_RATE;
    }

    // Return book, update fine, and increment inventory atomically
    const updatedTransaction = await prisma.$transaction(async (tx) => {
      const completedTransaction = await tx.bookTransaction.update({
        where: { id: transactionId },
        data: {
          status: "RETURNED",
          returnDate: now,
          fineAmount,
        },
      });

      await tx.libraryBook.update({
        where: { id: transaction.bookId },
        data: {
          availableCopies: { increment: 1 },
          status: BookStatus.AVAILABLE,
        },
      });

      return completedTransaction;
    });

    const fineMessage = fineAmount > 0 ? ` (Overdue fine accrued: ₹${fineAmount.toFixed(2)})` : "";

    return NextResponse.json({
      success: true,
      message: `Book returned and inventory updated.${fineMessage}`,
      data: updatedTransaction,
    });
  } catch (error) {
    console.error("Book Return Error:", error);
    return NextResponse.json({ success: false, message: "Failed to return book." }, { status: 500 });
  }
}
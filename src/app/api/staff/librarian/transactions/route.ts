import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function POST(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || (auth.session.role !== "LIBRARIAN" && auth.session.role !== "ADMIN")) {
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
    });

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student with this Roll Number not found." },
        { status: 404 }
      );
    }

    // 2. Verify book availability
    const book = await prisma.libraryBook.findUnique({
      where: { id: bookId },
    });

    if (!book || book.availableCopies <= 0) {
      return NextResponse.json(
        { success: false, message: "Book is currently out of stock or unavailable." },
        { status: 400 }
      );
    }

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + Number(days));

    // 3. Issue book and decrement available copy count atomically
    const [transaction] = await prisma.$transaction([
      prisma.bookTransaction.create({
        data: {
          bookId: book.id,
          studentId: student.id,
          dueDate,
          status: "ISSUED",
        },
      }),
      prisma.libraryBook.update({
        where: { id: book.id },
        data: {
          availableCopies: { decrement: 1 },
          status: book.availableCopies - 1 <= 0 ? "ISSUED" : "AVAILABLE",
        },
      }),
    ]);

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
    if (!auth || (auth.session.role !== "LIBRARIAN" && auth.session.role !== "ADMIN")) {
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
    });

    if (!transaction || transaction.status === "RETURNED") {
      return NextResponse.json(
        { success: false, message: "Transaction not found or book already returned." },
        { status: 400 }
      );
    }

    // Return book and increment available count atomically
    const [updatedTransaction] = await prisma.$transaction([
      prisma.bookTransaction.update({
        where: { id: transactionId },
        data: {
          status: "RETURNED",
          returnDate: new Date(),
        },
      }),
      prisma.libraryBook.update({
        where: { id: transaction.bookId },
        data: {
          availableCopies: { increment: 1 },
          status: "AVAILABLE",
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      message: "Book returned and inventory updated.",
      data: updatedTransaction,
    });
  } catch (error) {
    console.error("Book Return Error:", error);
    return NextResponse.json({ success: false, message: "Failed to return book." }, { status: 500 });
  }
}
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { BookStatus } from "@prisma/client";

const ALLOWED_ROLES = ["LIBRARIAN", "ADMIN", "SUPER_ADMIN"];

export async function GET(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query")?.trim();

    const where: any = {};
    if (query) {
      where.OR = [
        { title: { contains: query, mode: "insensitive" } },
        { author: { contains: query, mode: "insensitive" } },
        { isbn: { contains: query, mode: "insensitive" } },
      ];
    }

    const books = await prisma.libraryBook.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: books });
  } catch (error) {
    console.error("Librarian Books GET Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || !ALLOWED_ROLES.includes(auth.session.role)) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { isbn, title, author, publisher, edition, totalCopies } = body;

    if (!isbn?.trim() || !title?.trim() || !author?.trim()) {
      return NextResponse.json(
        { success: false, message: "ISBN, Title, and Author are required." },
        { status: 400 }
      );
    }

    const copies = Math.max(1, Number(totalCopies) || 1);
    const normalizedIsbn = isbn.trim().toUpperCase();

    const existing = await prisma.libraryBook.findUnique({
      where: { isbn: normalizedIsbn },
      select: { id: true },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: "A book with this ISBN already exists in the catalog." },
        { status: 409 }
      );
    }

    const newBook = await prisma.libraryBook.create({
      data: {
        isbn: normalizedIsbn,
        title: title.trim(),
        author: author.trim(),
        publisher: publisher?.trim() || null,
        edition: edition?.trim() || null,
        totalCopies: copies,
        availableCopies: copies,
        status: copies > 0 ? BookStatus.AVAILABLE : BookStatus.MAINTENANCE,
      },
    });

    return NextResponse.json(
      { success: true, message: "Book registered in catalog.", data: newBook },
      { status: 201 }
    );
  } catch (error) {
    console.error("Librarian Books POST Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error." }, { status: 500 });
  }
}
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET(req: Request) {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth || (auth.session.role !== "LIBRARIAN" && auth.session.role !== "ADMIN")) {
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
    if (!auth || (auth.session.role !== "LIBRARIAN" && auth.session.role !== "ADMIN")) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json();
    const { isbn, title, author, publisher, edition, totalCopies } = body;

    if (!isbn || !title || !author) {
      return NextResponse.json(
        { success: false, message: "ISBN, Title, and Author are required." },
        { status: 400 }
      );
    }

    const copies = Number(totalCopies) || 1;

    const existing = await prisma.libraryBook.findUnique({
      where: { isbn: isbn.trim().toUpperCase() },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: "A book with this ISBN already exists in catalog." },
        { status: 409 }
      );
    }

    const newBook = await prisma.libraryBook.create({
      data: {
        isbn: isbn.trim().toUpperCase(),
        title: title.trim(),
        author: author.trim(),
        publisher: publisher?.trim() || null,
        edition: edition?.trim() || null,
        totalCopies: copies,
        availableCopies: copies,
        status: copies > 0 ? "AVAILABLE" : "MAINTENANCE",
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
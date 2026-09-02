import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ticketNumber = searchParams.get("ticketNumber");
    const rollNumber = searchParams.get("rollNumber");

    // Lookup single ticket by Ticket Number
    if (ticketNumber) {
      const ticket = await prisma.grievanceTicket.findUnique({
        where: { ticketNumber: ticketNumber.trim().toUpperCase() },
      });

      if (!ticket) {
        return NextResponse.json(
          { success: false, message: "Ticket not found." },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, tickets: [ticket] });
    }

    // Lookup all tickets by Roll Number
    if (rollNumber) {
      const tickets = await prisma.grievanceTicket.findMany({
        where: {
          rollNumber: {
            equals: rollNumber.trim().toUpperCase(),
            mode: "insensitive",
          },
        },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({ success: true, tickets });
    }

    return NextResponse.json(
      {
        success: false,
        message: "Please provide a valid ticketNumber or rollNumber.",
      },
      { status: 400 }
    );
  } catch (error) {
    console.error("Grievance Track Error:", error);
    return NextResponse.json(
      { success: false, message: "Error fetching ticket status." },
      { status: 500 }
    );
  }
}
import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { RegistrarVerificationConsole } from "@/components/registrar/RegistrarVerificationConsole";

export const dynamic = "force-dynamic";

export default async function RegistrarVerificationPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_session")?.value;
  const session = await verifyStaffSession(token);

  if (
    !session ||
    (session.role !== "REGISTRAR" &&
      session.role !== "CLERK" &&
      session.role !== "SUPER_ADMIN" &&
      session.role !== "ADMIN")
  ) {
    redirect("/staff/login?redirect=/staff/registrar/verification");
  }

  // Fetch pending or completed verification inquiries & bonafide requests
  const verificationTickets = await prisma.grievanceTicket.findMany({
    where: {
      category: { in: ["VERIFICATION", "BONAFIDE", "TRANSCRIPT", "ACADEMIC"] },
    },
    include: {
      student: {
        select: {
          id: true,
          fullName: true,
          rollNo: true,
          regNo: true,
          department: true,
          currentSemester: true,
          status: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="w-full min-h-screen bg-background text-foreground p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <RegistrarVerificationConsole
          initialTickets={verificationTickets.map((t) => ({
            id: t.id,
            ticketNumber: t.ticketNumber,
            studentName: t.studentName,
            rollNumber: t.rollNumber,
            studentEmail: t.studentEmail,
            category: t.category,
            subcategory: t.subcategory,
            urgency: t.urgency,
            description: t.description,
            status: t.status,
            createdAt: t.createdAt.toISOString(),
            department: t.student?.department || "Academic Affairs",
            regNo: t.student?.regNo || "—",
          }))}
        />
      </div>
    </main>
  );
}
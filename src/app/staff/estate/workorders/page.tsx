import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { EstateWorkordersConsole } from "@/components/estate/EstateWorkordersConsole";

export const dynamic = "force-dynamic";

export default async function EstateWorkordersPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_session")?.value;
  const session = await verifyStaffSession(token);

  if (!session) {
    redirect("/staff/login?redirect=/staff/estate/workorders");
  }

  const workorders = await prisma.grievanceTicket.findMany({
    where: {
      category: { in: ["ESTATE", "MAINTENANCE", "FACILITY", "INFRASTRUCTURE", "HOSTEL"] },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="w-full min-h-screen bg-background text-foreground p-3 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <EstateWorkordersConsole
          initialWorkorders={workorders.map((w) => ({
            id: w.id,
            ticketNumber: w.ticketNumber,
            studentName: w.studentName,
            rollNumber: w.rollNumber,
            category: w.category,
            subcategory: w.subcategory,
            urgency: w.urgency,
            description: w.description,
            context: w.context,
            status: w.status,
            adminRemarks: w.adminRemarks,
            createdAt: w.createdAt.toISOString(),
          }))}
        />
      </div>
    </main>
  );
}
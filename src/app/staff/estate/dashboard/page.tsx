import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { EstateFacilityConsole } from "@/components/estate/EstateFacilityConsole";

export const dynamic = "force-dynamic";

export default async function EstateDashboardPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_session")?.value;
  const session = await verifyStaffSession(token);

  if (!session) {
    redirect("/staff/login?redirect=/staff/estate/dashboard");
  }

  // 1. Fetch live campus facility health statuses (stored in CampusStatus model)
  const facilities = await prisma.campusStatus.findMany({
    orderBy: { facilityName: "asc" },
  });

  // 2. Fetch all estate, civil, electrical, and maintenance breakdown work orders
  const maintenanceTickets = await prisma.grievanceTicket.findMany({
    where: {
      category: { in: ["ESTATE", "MAINTENANCE", "FACILITY", "INFRASTRUCTURE", "HOSTEL"] },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <main className="w-full min-h-screen bg-background text-foreground p-3 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <EstateFacilityConsole
          initialFacilities={facilities.map((f) => ({
            id: f.id,
            facilityId: f.facilityId,
            facilityName: f.facilityName,
            currentDetail: f.currentDetail,
            status: f.status,
            updatedAt: f.updatedAt.toISOString(),
          }))}
          initialTickets={maintenanceTickets.map((t) => ({
            id: t.id,
            ticketNumber: t.ticketNumber,
            studentName: t.studentName,
            rollNumber: t.rollNumber,
            category: t.category,
            subcategory: t.subcategory,
            urgency: t.urgency,
            description: t.description,
            status: t.status,
            createdAt: t.createdAt.toISOString(),
          }))}
        />
      </div>
    </main>
  );
}
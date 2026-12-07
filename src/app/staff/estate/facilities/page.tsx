import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { EstateFacilitiesGridConsole } from "@/components/estate/EstateFacilitiesGridConsole";

export const dynamic = "force-dynamic";

export default async function EstateFacilitiesPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_session")?.value;
  const session = await verifyStaffSession(token);

  if (!session) {
    redirect("/staff/login?redirect=/staff/estate/facilities");
  }

  const facilities = await prisma.campusStatus.findMany({
    orderBy: { facilityName: "asc" },
  });

  return (
    <main className="w-full min-h-screen bg-background text-foreground p-3 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <EstateFacilitiesGridConsole
          initialFacilities={facilities.map((f) => ({
            id: f.id,
            facilityId: f.facilityId,
            facilityName: f.facilityName,
            currentDetail: f.currentDetail,
            status: f.status,
            updatedAt: f.updatedAt.toISOString(),
          }))}
        />
      </div>
    </main>
  );
}
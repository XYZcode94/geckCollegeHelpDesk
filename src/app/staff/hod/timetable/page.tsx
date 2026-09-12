import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyStaffSession } from "@/lib/auth";
import { HodTimetableConsole } from "@/components/hod/HodTimetableConsole";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HodTimetablePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_session")?.value;
  const session = await verifyStaffSession(token);

  if (!session || (session.role !== "HOD" && session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    redirect("/staff/login?redirect=/staff/hod/timetable");
  }

  const staff = await prisma.staff.findUnique({
    where: { id: session.staffId },
    include: { headedDepartment: true, primaryDepartment: true },
  });

  const departmentName = staff?.headedDepartment?.name || staff?.primaryDepartment?.name || "Civil Engineering";

  return (
    <main className="w-full min-h-screen bg-background text-foreground p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <HodTimetableConsole initialTimetable={[]} departmentName={departmentName} />
      </div>
    </main>
  );
}
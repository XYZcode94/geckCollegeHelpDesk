import React from "react";
import { redirect } from "next/navigation";
import { getAuthorizedStaff } from "@/lib/authorization";
import { HodTimetableConsole } from "@/components/hod/HodTimetableConsole";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HodTimetablePage() {
  const auth = await getAuthorizedStaff();

  if (
    !auth ||
    !auth.permissions.includes("timetable.view") ||
    (auth.session.role !== "HOD" && auth.session.role !== "SUPER_ADMIN" && auth.session.role !== "ADMIN")
  ) {
    redirect("/staff/login?redirect=/staff/hod/timetable");
  }

  const staff = await prisma.staff.findUnique({
    where: { id: auth.session.staffId },
    include: { headedDepartment: true, primaryDepartment: true },
  });

  const department = staff?.headedDepartment || staff?.primaryDepartment;
  const departmentName = department?.name || "Department";
  const records = department
    ? await prisma.timetable.findMany({
        where: { departmentId: department.id, archivedAt: null },
        include: { periods: { orderBy: [{ day: "asc" }, { slot: "asc" }] } },
        orderBy: [{ academicYear: "desc" }, { semester: "asc" }],
      })
    : [];
  const initialTimetable = records.flatMap((timetable) =>
    timetable.periods.map((period) => ({
      id: `${timetable.id}-${period.id}`,
      dayOfWeek: period.day,
      timeSlot: period.time,
      subjectCode: period.code,
      subjectName: period.subject,
      facultyName: period.faculty,
      roomNumber: period.room,
      semester: timetable.semester,
    }))
  );

  return (
    <main className="w-full min-h-screen bg-background text-foreground p-3 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <HodTimetableConsole initialTimetable={initialTimetable} departmentName={departmentName} />
      </div>
    </main>
  );
}
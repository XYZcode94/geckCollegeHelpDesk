import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyStaffSession } from "@/lib/auth";
import { HodStudentsConsole } from "@/components/hod/HodStudentsConsole";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HodStudentsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_session")?.value;
  const session = await verifyStaffSession(token);

  if (!session || (session.role !== "HOD" && session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    redirect("/staff/login?redirect=/staff/hod/students");
  }

  const staff = await prisma.staff.findUnique({
    where: { id: session.staffId },
    include: { headedDepartment: true, primaryDepartment: true },
  });

  const departmentName = staff?.headedDepartment?.name || staff?.primaryDepartment?.name || "Civil Engineering";

  const students = await prisma.student.findMany({
    where: { department: { contains: departmentName, mode: "insensitive" } },
    select: {
      id: true,
      rollNo: true,
      regNo: true,
      fullName: true,
      email: true,
      currentSemester: true,
      branch: true,
      status: true,
    },
    orderBy: { rollNo: "asc" },
  });

  return (
    <main className="w-full min-h-screen bg-background text-foreground p-3 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <HodStudentsConsole
          initialStudents={students.map((s) => ({ ...s, status: s.status as any }))}
          departmentName={departmentName}
        />
      </div>
    </main>
  );
}
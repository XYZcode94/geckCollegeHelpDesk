import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { RegistrarStudentsConsole } from "@/components/registrar/RegistrarStudentsConsole";

export const dynamic = "force-dynamic";

export default async function RegistrarStudentsPage() {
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
    redirect("/staff/login?redirect=/staff/registrar/students");
  }

  const students = await prisma.student.findMany({
    select: {
      id: true,
      rollNo: true,
      regNo: true,
      fullName: true,
      email: true,
      phone: true,
      department: true,
      branch: true,
      currentSemester: true,
      admissionType: true,
      admissionYear: true,
      status: true,
      residenceType: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="w-full min-h-screen bg-background text-foreground p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <RegistrarStudentsConsole
          initialStudents={students.map((st) => ({
            ...st,
            createdAt: st.createdAt.toISOString(),
          }))}
        />
      </div>
    </main>
  );
}
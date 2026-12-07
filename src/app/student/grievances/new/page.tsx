import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyStudentSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { GrievanceSubmissionForm } from "@/components/student/GrievanceSubmissionForm";

export const dynamic = "force-dynamic";

export default async function NewGrievancePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("student_session")?.value;
  const session = await verifyStudentSession(token);

  if (!session || !session.studentId) {
    redirect("/student/login?from=/student/grievances/new");
  }

  const student = await prisma.student.findUnique({
    where: { id: session.studentId },
    select: {
      fullName: true,
      rollNo: true,
      email: true,
      department: true,
      gender: true,
      residenceType: true,
      hostelName: true,
      roomNumber: true,
    },
  });

  if (!student) {
    redirect("/student/login");
  }

  return (
    <main className="w-full min-h-screen bg-background text-foreground p-4 sm:p-6 lg:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <Link
          href="/student/grievances"
          className="inline-flex items-center gap-1.5 min-h-11 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Grievance Log</span>
        </Link>

        <div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
            Lodge Student Grievance Petition
          </h1>
          <p className="text-xs text-muted-foreground mt-1 font-medium">
            File academic appeals, campus maintenance requests, or residential petitions with institutional tracking
          </p>
        </div>

        <GrievanceSubmissionForm studentProfile={student} />
      </div>
    </main>
  );
}
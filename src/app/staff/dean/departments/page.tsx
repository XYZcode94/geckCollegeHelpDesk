import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { Building2, ArrowLeft, Mail, Users, BookOpen } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DeanDepartmentsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_session")?.value;
  const session = await verifyStaffSession(token);

  if (!session || (session.role !== "DEAN" && session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    redirect("/staff/login?redirect=/staff/dean/departments");
  }

  const departments = await prisma.department.findMany({
    include: {
      hod: { select: { fullName: true, email: true, employeeId: true, designation: true } },
      _count: { select: { staffMembers: true, subjects: true } },
    },
    orderBy: { code: "asc" },
  });

  return (
    <main className="w-full min-h-screen bg-background text-foreground p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6 sm:space-y-8 pb-16">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-xs">
        <div className="flex items-center gap-2 mb-2">
          <Link
            href="/staff/dean/dashboard"
            className="inline-flex items-center gap-1 min-h-9 text-xs font-semibold text-muted-foreground hover:text-foreground transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Dean Dashboard</span>
          </Link>
        </div>
        <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
          Academic Department Jurisdictions
        </h1>
        <p className="text-xs text-muted-foreground mt-1 font-medium">
          Organizational profile, leadership contacts, and faculty allocations by academic branch
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {departments.map((dept) => (
          <div key={dept.id} className="p-4 sm:p-6 rounded-2xl border border-border bg-card shadow-xs space-y-4 flex flex-col justify-between hover:border-primary/40 transition">
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3">
                <span className="font-mono text-xs font-black uppercase px-2.5 py-1 rounded-md bg-muted text-primary border border-border">
                  {dept.code}
                </span>
                <span className="text-[11px] font-mono text-muted-foreground">ID: {dept.id.slice(0, 8)}...</span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-foreground mt-3 break-words">{dept.name}</h2>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{dept.description || "Official academic department of engineering."}</p>
            </div>

            <div className="pt-4 border-t border-border space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground">Head of Department (HOD):</span>
                <span className="font-bold text-foreground">{dept.hod?.fullName || "Unassigned"}</span>
              </div>
              {dept.hod?.email && (
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-muted-foreground">Official Email:</span>
                  <span className="text-primary break-all">{dept.hod.email}</span>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/60 text-xs">
                <div className="p-2.5 rounded-xl bg-background border border-border flex items-center justify-between">
                  <span className="text-muted-foreground">Faculty</span>
                  <span className="font-mono font-bold text-foreground">{dept._count.staffMembers}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-background border border-border flex items-center justify-between">
                  <span className="text-muted-foreground">Courses</span>
                  <span className="font-mono font-bold text-foreground">{dept._count.subjects}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
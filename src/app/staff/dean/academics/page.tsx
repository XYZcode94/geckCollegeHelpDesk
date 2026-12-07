import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { Layers, ArrowLeft, Users } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DeanAcademicsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_session")?.value;
  const session = await verifyStaffSession(token);

  if (!session || (session.role !== "DEAN" && session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    redirect("/staff/login?redirect=/staff/dean/academics");
  }

  const [subjects, departments, sharedFaculty, facultySubjectAssignments] = await Promise.all([
    prisma.subject.findMany({
      orderBy: [{ semester: "asc" }, { code: "asc" }],
    }),
    prisma.department.findMany({
      orderBy: { code: "asc" },
    }),
    prisma.facultyDepartment.findMany({
      include: {
        staff: { select: { fullName: true, employeeId: true, designation: true } },
        department: { select: { name: true, code: true } },
      },
    }),
    prisma.facultySubject.findMany({
      include: {
        staff: { select: { fullName: true, employeeId: true } },
      },
    }),
  ]);

  // Index departments by departmentId for O(1) resolution
  const departmentMap = new Map<string, { name: string; code: string }>();
  departments.forEach((dept) => {
    departmentMap.set(dept.id, { name: dept.name, code: dept.code });
  });

  // Group faculty assignments by subjectId
  const facultyBySubjectMap = new Map<string, Array<{ fullName: string; employeeId: string }>>();
  facultySubjectAssignments.forEach((fsa) => {
    const existing = facultyBySubjectMap.get(fsa.subjectId) || [];
    existing.push({
      fullName: fsa.staff.fullName,
      employeeId: fsa.staff.employeeId,
    });
    facultyBySubjectMap.set(fsa.subjectId, existing);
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
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Institutional Curriculum & Academic Affairs
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Curricular frameworks, active semester offerings, and cross-department teaching appointments
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground bg-muted p-2.5 rounded-xl border border-border self-start sm:self-center shrink-0">
            <Layers className="h-4 w-4 text-primary shrink-0" />
            <span>Total Subjects: {subjects.length}</span>
          </div>
        </div>
      </div>

      {/* Shared Appointments Alert Card */}
      {sharedFaculty.length > 0 && (
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-bold text-foreground">Cross-Department Faculty Appointments</h2>
          </div>
          <p className="text-xs text-muted-foreground">
            Professors serving dual teaching appointments across multiple engineering disciplines:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            {sharedFaculty.map((sf) => (
              <div key={`${sf.staffId}-${sf.departmentId}`} className="p-3.5 rounded-xl border border-border bg-background flex flex-col justify-between gap-2 shadow-2xs">
                <div>
                  <div className="font-bold text-xs text-foreground">{sf.staff.fullName}</div>
                  <div className="font-mono text-[10px] text-muted-foreground">{sf.staff.employeeId} • {sf.staff.designation}</div>
                </div>
                <div className="pt-2 border-t border-border flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">Cross-Appointed:</span>
                  <span className="font-mono font-bold text-primary">{sf.department.code}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Master Subject Ledger */}
      <div className="rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-border flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-foreground">Master Curriculum Ledger</h2>
          <span className="text-[11px] font-mono text-muted-foreground">Accreditation Compliant</span>
        </div>

        {/* Mobile Subject Cards */}
        <div className="md:hidden divide-y divide-border">
          {subjects.map((s) => {
            const dept = departmentMap.get(s.departmentId);
            const assignedTeachers = facultyBySubjectMap.get(s.id) || [];

            return (
              <div key={s.id} className="p-4 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-bold text-primary">{s.code}</span>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-muted text-muted-foreground border border-border">
                      {dept?.code || s.departmentId}
                    </span>
                    <span className="font-mono text-foreground font-semibold">Sem {s.semester}</span>
                  </div>
                </div>
                <p className="font-semibold text-foreground break-words">{s.name}</p>
                <div className="pt-1 text-[11px]">
                  {assignedTeachers.length === 0 ? (
                    <span className="text-muted-foreground italic">Unassigned</span>
                  ) : (
                    <div className="space-y-0.5">
                      {assignedTeachers.map((t) => (
                        <div key={t.employeeId} className="text-foreground font-medium">
                          {t.fullName} <span className="text-muted-foreground font-mono text-[10px]">({t.employeeId})</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[660px] text-left text-xs border-collapse">
            <thead className="bg-muted/50 border-b border-border text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="py-4 px-5">Subject Code</th>
                <th className="py-4 px-5">Course Title</th>
                <th className="py-4 px-5">Department</th>
                <th className="py-4 px-5">Semester</th>
                <th className="py-4 px-5">Assigned Faculty</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {subjects.map((s) => {
                const dept = departmentMap.get(s.departmentId);
                const assignedTeachers = facultyBySubjectMap.get(s.id) || [];

                return (
                  <tr key={s.id} className="hover:bg-muted/30 transition">
                    <td className="py-4 px-5 font-mono font-bold text-primary">{s.code}</td>
                    <td className="py-4 px-5 font-semibold text-foreground">{s.name}</td>
                    <td className="py-4 px-5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-muted text-muted-foreground border border-border">
                        {dept?.code || s.departmentId}
                      </span>
                    </td>
                    <td className="py-4 px-5 font-mono text-foreground font-semibold">Semester {s.semester}</td>
                    <td className="py-4 px-5">
                      {assignedTeachers.length === 0 ? (
                        <span className="text-muted-foreground italic text-[11px]">Unassigned</span>
                      ) : (
                        <div className="space-y-0.5">
                          {assignedTeachers.map((t) => (
                            <div key={t.employeeId} className="text-foreground font-medium">
                              {t.fullName} <span className="text-muted-foreground font-mono text-[10px]">({t.employeeId})</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
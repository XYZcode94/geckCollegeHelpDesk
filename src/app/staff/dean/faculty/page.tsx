import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";
import Link from "next/link";
import { Users, ArrowLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function DeanFacultyPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("staff_session")?.value;
  const session = await verifyStaffSession(token);

  if (!session || (session.role !== "DEAN" && session.role !== "SUPER_ADMIN" && session.role !== "ADMIN")) {
    redirect("/staff/login?redirect=/staff/dean/faculty");
  }

  const [facultyMembers, allCrossAppointments] = await Promise.all([
    prisma.staff.findMany({
      where: {
        role: { in: ["HOD", "FACULTY", "LAB_ASSISTANT"] },
      },
      orderBy: [{ role: "asc" }, { fullName: "asc" }],
    }),
    prisma.facultyDepartment.findMany({
      include: {
        department: { select: { code: true, name: true } },
      },
    }),
  ]);

  // Index cross appointments by staffId
  const crossAppointmentsMap = new Map<string, Array<{ code: string; name: string }>>();
  allCrossAppointments.forEach((ca) => {
    const list = crossAppointmentsMap.get(ca.staffId) || [];
    list.push({ code: ca.department.code, name: ca.department.name });
    crossAppointmentsMap.set(ca.staffId, list);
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
              Faculty & Academic Personnel Directory
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Institutional register of department chairs, professors, associate faculty, and laboratory educators
            </p>
          </div>
          <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground bg-muted p-2.5 rounded-xl border border-border self-start sm:self-center shrink-0">
            <Users className="h-4 w-4 text-primary shrink-0" />
            <span>Total Faculty: {facultyMembers.length}</span>
          </div>
        </div>
      </div>

      {/* Mobile Faculty Cards */}
      <div className="md:hidden space-y-3">
        {facultyMembers.map((f) => {
          const crossAppts = crossAppointmentsMap.get(f.id) || [];

          return (
            <div
              key={f.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-2.5 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono font-bold text-primary text-[11px]">{f.employeeId}</span>
                  <div className="font-bold text-foreground break-words mt-0.5">{f.fullName}</div>
                  <div className="text-[11px] font-mono text-muted-foreground break-all">{f.email}</div>
                </div>
                <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                  {f.status}
                </span>
              </div>

              <div className="pt-2 border-t border-border/60 flex flex-wrap items-center justify-between gap-2">
                <span className="text-muted-foreground font-medium">{f.designation}</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-muted text-foreground border border-border">
                  {f.department || "General"}
                </span>
              </div>

              {crossAppts.length > 0 && (
                <div className="flex items-center gap-1 flex-wrap pt-1">
                  {crossAppts.map((ca) => (
                    <span
                      key={ca.code}
                      title={ca.name}
                      className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-primary/10 text-primary border border-primary/20"
                    >
                      {ca.code}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block rounded-2xl border border-border bg-card shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs border-collapse">
            <thead className="bg-muted/50 border-b border-border text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="py-4 px-5">Employee ID</th>
                <th className="py-4 px-5">Faculty Name</th>
                <th className="py-4 px-5">Designation</th>
                <th className="py-4 px-5">Primary Discipline</th>
                <th className="py-4 px-5">Cross Appointments</th>
                <th className="py-4 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {facultyMembers.map((f) => {
                const crossAppts = crossAppointmentsMap.get(f.id) || [];

                return (
                  <tr key={f.id} className="hover:bg-muted/30 transition">
                    <td className="py-4 px-5 font-mono font-bold text-primary">{f.employeeId}</td>
                    <td className="py-4 px-5">
                      <div className="font-bold text-foreground">{f.fullName}</div>
                      <div className="text-[11px] font-mono text-muted-foreground">{f.email}</div>
                    </td>
                    <td className="py-4 px-5 text-muted-foreground font-medium">{f.designation}</td>
                    <td className="py-4 px-5">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-muted text-foreground border border-border">
                        {f.department || "General"}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      {crossAppts.length === 0 ? (
                        <span className="text-muted-foreground text-[10px] font-mono">—</span>
                      ) : (
                        <div className="flex items-center gap-1 flex-wrap">
                          {crossAppts.map((ca) => (
                            <span
                              key={ca.code}
                              title={ca.name}
                              className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-primary/10 text-primary border border-primary/20"
                            >
                              {ca.code}
                            </span>
                          ))}
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                        {f.status}
                      </span>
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
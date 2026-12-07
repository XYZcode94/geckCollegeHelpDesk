"use client";

import React, { useState } from "react";
import {
  Users,
  Search,
  Filter,
  GraduationCap,
  Download,
  Building2,
  Calendar,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface StudentRecord {
  id: string;
  rollNo: string;
  regNo: string;
  fullName: string;
  email: string;
  phone: string | null;
  department: string;
  branch: string;
  currentSemester: number;
  admissionType: string;
  admissionYear: number;
  status: string;
  residenceType: string;
  createdAt: string;
}

interface Props {
  initialStudents: StudentRecord[];
}

export function RegistrarStudentsConsole({ initialStudents }: Props) {
  const [students, setStudents] = useState<StudentRecord[]>(initialStudents);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [deptFilter, setDeptFilter] = useState("ALL");

  const departments = Array.from(new Set(students.map((s) => s.department)));

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.regNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || s.status === statusFilter;
    const matchesDept = deptFilter === "ALL" || s.department === deptFilter;

    return matchesSearch && matchesStatus && matchesDept;
  });

  return (
    <div className="space-y-6 text-foreground pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-widest text-primary font-bold mb-1 block">
              Registrar Academic Registry
            </span>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Institutional Student Master Roll
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Comprehensive registry, enrollment status, and degree track validation
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto shrink-0">
            <div className="px-3.5 py-2 rounded-xl bg-muted border border-border text-xs font-mono text-muted-foreground">
              Total Enrolled: <strong className="text-foreground">{students.length}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Strip */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student name, roll, or reg no..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-card text-base sm:text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="flex-1 sm:flex-initial h-11 px-3 rounded-xl border border-border bg-card text-base sm:text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition cursor-pointer"
          >
            <option value="ALL">All Departments</option>
            {departments.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="flex-1 sm:flex-initial h-11 px-3 rounded-xl border border-border bg-card text-base sm:text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="ALUMNI">Alumni</option>
            <option value="DROPOUT">Dropout</option>
          </select>
        </div>
      </div>

      {/* Mobile Student Cards */}
      <div className="md:hidden space-y-3">
        {filteredStudents.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card py-16 px-4 text-center text-muted-foreground text-xs font-medium shadow-sm">
            No student records match the specified filters.
          </div>
        ) : (
          filteredStudents.map((st) => (
            <div key={st.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm space-y-2.5 text-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-foreground break-words">{st.fullName}</div>
                  <div className="font-mono text-[11px] text-muted-foreground">{st.rollNo}</div>
                </div>
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider shrink-0 ${
                    st.status === "ACTIVE"
                      ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                      : "bg-muted text-muted-foreground border border-border"
                  }`}
                >
                  {st.status}
                </span>
              </div>
              <div className="font-mono text-[11px] text-muted-foreground">
                Reg: {st.regNo} · {st.admissionType} ({st.admissionYear})
              </div>
              <div>
                <div className="font-semibold text-foreground">{st.department}</div>
                <div className="text-muted-foreground text-[11px]">
                  Semester {st.currentSemester} · {st.residenceType}
                </div>
              </div>
              <div className="pt-2 border-t border-border font-mono text-[11px] text-muted-foreground break-all space-y-0.5">
                <div>{st.email}</div>
                <div>{st.phone || "—"}</div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Roster Table */}
      <div className="hidden md:block rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left border-collapse text-xs">
            <thead className="bg-muted/50 border-b border-border text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="py-4 px-5">Student / Roll</th>
                <th className="py-4 px-5">Reg / Admission</th>
                <th className="py-4 px-5">Department & Sem</th>
                <th className="py-4 px-5">Residence Type</th>
                <th className="py-4 px-5">Contact</th>
                <th className="py-4 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-muted-foreground text-xs font-medium">
                    No student records match the specified filters.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((st) => (
                  <tr key={st.id} className="hover:bg-muted/50 transition">
                    <td className="py-4 px-5">
                      <div className="font-bold text-foreground">{st.fullName}</div>
                      <div className="font-mono text-[11px] text-muted-foreground">{st.rollNo}</div>
                    </td>
                    <td className="py-4 px-5 font-mono text-muted-foreground">
                      <div>{st.regNo}</div>
                      <div className="text-[10px] text-muted-foreground/70">
                        {st.admissionType} ({st.admissionYear})
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-semibold text-foreground">{st.department}</div>
                      <div className="text-muted-foreground text-[11px]">Semester {st.currentSemester}</div>
                    </td>
                    <td className="py-4 px-5 font-mono text-xs text-muted-foreground">
                      {st.residenceType}
                    </td>
                    <td className="py-4 px-5">
                      <div className="font-mono text-muted-foreground text-[11px]">{st.email}</div>
                      <div className="text-[11px] text-muted-foreground/70">{st.phone || "—"}</div>
                    </td>
                    <td className="py-4 px-5">
                      <span
                        className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                          st.status === "ACTIVE"
                            ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                            : "bg-muted text-muted-foreground border border-border"
                        }`}
                      >
                        {st.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
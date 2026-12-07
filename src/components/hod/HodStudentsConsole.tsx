"use client";

import React, { useState } from "react";
import { Users, Search, GraduationCap, Mail, Phone, ExternalLink } from "lucide-react";
import type { DepartmentStudentRosterItem } from "@/types/hod";

interface Props {
  initialStudents: DepartmentStudentRosterItem[];
  departmentName: string;
}

export function HodStudentsConsole({ initialStudents, departmentName }: Props) {
  const [students] = useState<DepartmentStudentRosterItem[]>(initialStudents);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSemester, setSelectedSemester] = useState<string>("ALL");

  const filteredStudents = students.filter((st) => {
    const matchesSem =
      selectedSemester === "ALL" ? true : st.currentSemester.toString() === selectedSemester;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      st.fullName.toLowerCase().includes(q) ||
      st.rollNo.toLowerCase().includes(q) ||
      st.regNo.toLowerCase().includes(q);

    return matchesSem && matchesSearch;
  });

  return (
    <div className="space-y-6 text-foreground pb-12 bg-background">
      {/* Top Banner Header */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-widest text-primary font-bold mb-1 block">
              HOD Student Records
            </span>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground break-words">
              {departmentName} Student Roster
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Total active enrollment: <strong className="text-foreground font-mono">{students.length} students</strong>
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-muted border border-border text-xs font-mono text-muted-foreground shadow-inner self-start sm:self-center shrink-0">
            <GraduationCap className="h-4 w-4 text-primary shrink-0" />
            <span>Verified Departmental Roll</span>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar Strip */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student name or roll number..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-card text-base sm:text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition shadow-inner"
          />
        </div>

        <select
          value={selectedSemester}
          onChange={(e) => setSelectedSemester(e.target.value)}
          className="h-11 px-4 rounded-xl border border-border bg-card text-base sm:text-xs font-bold text-foreground focus:outline-none focus:ring-2 focus:ring-ring transition cursor-pointer"
        >
          <option value="ALL">All Semesters</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
            <option key={sem} value={sem.toString()}>
              Semester {sem}
            </option>
          ))}
        </select>
      </div>

      {/* Mobile Student Cards */}
      <div className="md:hidden space-y-3">
        {filteredStudents.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground text-xs font-medium shadow-sm">
            No departmental students match the current filter criteria.
          </div>
        ) : (
          filteredStudents.map((st) => (
            <div
              key={st.id}
              className="rounded-2xl border border-border bg-card p-4 shadow-sm space-y-2 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-foreground break-words">{st.fullName}</div>
                  <div className="font-mono text-muted-foreground mt-0.5">
                    {st.rollNo} <span className="text-muted-foreground/70 font-normal">({st.regNo})</span>
                  </div>
                </div>
                <span className="shrink-0 inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 tracking-wider">
                  {st.status}
                </span>
              </div>
              <div className="font-semibold text-foreground pt-1 border-t border-border/60">
                {st.branch} · Sem {st.currentSemester}
              </div>
              <div className="font-mono text-muted-foreground break-all text-[11px]">{st.email}</div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Roster Data Table Card */}
      <div className="hidden md:block rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse text-xs">
            <thead className="bg-muted/50 border-b border-border text-[10px] font-extrabold uppercase tracking-widest text-muted-foreground">
              <tr>
                <th className="py-4 px-5">Student Name</th>
                <th className="py-4 px-5">Roll / Reg Number</th>
                <th className="py-4 px-5">Branch & Semester</th>
                <th className="py-4 px-5">Email Contact</th>
                <th className="py-4 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center text-muted-foreground text-xs font-medium">
                    No departmental students match the current filter criteria.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((st) => (
                  <tr key={st.id} className="hover:bg-muted/50 transition">
                    <td className="py-4 px-5 font-bold text-foreground">{st.fullName}</td>
                    <td className="py-4 px-5 font-mono text-muted-foreground">
                      {st.rollNo} <span className="text-muted-foreground/70 font-normal">({st.regNo})</span>
                    </td>
                    <td className="py-4 px-5 font-semibold text-foreground">
                      {st.branch} · Sem {st.currentSemester}
                    </td>
                    <td className="py-4 px-5 font-mono text-muted-foreground">{st.email}</td>
                    <td className="py-4 px-5">
                      <span className="inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 tracking-wider">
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
"use client";

import React, { useEffect, useState } from "react";
import {
  BookOpen,
  Users,
  Search,
  Filter,
  GraduationCap,
  Mail,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface Student {
  id: string;
  rollNo: string;
  regNo: string;
  fullName: string;
  email: string;
  department: string;
  branch: string;
  currentSemester: number;
  academicYear: string;
}

interface Subject {
  id: string;
  code: string;
  name: string;
  semester: number;
}

export default function FacultyClassesPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [departments, setDepartments] = useState<string[]>([]);
  const [selectedSemester, setSelectedSemester] = useState<string>("ALL");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const url =
        selectedSemester === "ALL"
          ? "/api/staff/faculty/classes"
          : `/api/staff/faculty/classes?semester=${selectedSemester}`;
      const res = await fetch(url);
      const json = await res.json();
      if (res.ok && json.success) {
        setStudents(json.data.students);
        setSubjects(json.data.subjects);
        setDepartments(json.data.departments);
      }
    } catch (err) {
      console.error("Failed to load classes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, [selectedSemester]);

  const filtered = students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(query.toLowerCase()) ||
      s.rollNo.toLowerCase().includes(query.toLowerCase()) ||
      s.email.toLowerCase().includes(query.toLowerCase())
  );

  const availableSemesters = Array.from(new Set(subjects.map((s) => s.semester))).sort();

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Assigned Classes & Rosters</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Student rolls enrolled across your teaching assignments ({departments.join(", ")})
          </p>
        </div>

        <button
          onClick={fetchClasses}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-border bg-card text-xs font-semibold hover:bg-muted transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Filter and Search Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search student name, roll no, email..."
            className="w-full pl-10 pr-3 py-2 rounded-xl border border-border bg-background text-xs outline-none focus:border-indigo-600"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="rounded-xl border border-border bg-background px-3 py-2 text-xs outline-none"
          >
            <option value="ALL">All Assigned Semesters</option>
            {availableSemesters.map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-24 text-center text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Loading class roster...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
          No students found matching the selected criteria.
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border text-muted-foreground bg-muted/20">
                <tr>
                  <th className="p-3.5">Roll No</th>
                  <th className="p-3.5">Registration No</th>
                  <th className="p-3.5">Student Name</th>
                  <th className="p-3.5">Semester</th>
                  <th className="p-3.5">Department</th>
                  <th className="p-3.5">Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((s) => (
                  <tr key={s.id} className="hover:bg-muted/30 transition">
                    <td className="p-3.5 font-mono font-bold text-foreground">{s.rollNo}</td>
                    <td className="p-3.5 font-mono text-muted-foreground">{s.regNo}</td>
                    <td className="p-3.5 font-semibold text-foreground">{s.fullName}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-muted">
                        Sem {s.currentSemester}
                      </span>
                    </td>
                    <td className="p-3.5 text-muted-foreground">{s.department}</td>
                    <td className="p-3.5 text-muted-foreground">
                      <div className="flex items-center gap-1.5">
                        <Mail className="h-3 w-3" />
                        <span>{s.email}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
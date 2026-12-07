"use client";

import React, { useEffect, useState } from "react";
import {
  Users,
  Search,
  BookOpen,
  Mail,
  Phone,
  ShieldCheck,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface FacultyMember {
  id: string;
  employeeId: string;
  fullName: string;
  email: string;
  phone: string | null;
  designation: string;
  role: string;
  department?: string;
  employmentType: string;
  status: string;
  isShared: boolean;
  teachingSubjects: Array<{
    subject: { code: string; name: string; semester: number };
  }>;
}

export default function HodFacultyPage() {
  const [faculty, setFaculty] = useState<FacultyMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const fetchFaculty = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/hod/faculty");
      const json = await res.json();
      if (res.ok && json.success) {
        setFaculty([...json.data.primaryFaculty, ...json.data.sharedFaculty]);
      }
    } catch (err) {
      console.error("Failed to load faculty:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaculty();
  }, []);

  const filtered = faculty.filter(
    (f) =>
      f.fullName.toLowerCase().includes(query.toLowerCase()) ||
      f.employeeId.toLowerCase().includes(query.toLowerCase()) ||
      f.email.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5 sm:pb-6">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-foreground">Department Faculty Directory</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Overview of department staff, shared faculty cross-appointments, and teaching assignments
          </p>
        </div>

        <button
          onClick={fetchFaculty}
          className="w-full sm:w-auto min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-border bg-card text-xs font-semibold hover:bg-muted transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by faculty name, EMP ID, or email..."
          className="w-full min-h-11 sm:min-h-9 pl-10 pr-3 py-2 rounded-xl border border-border bg-background text-base sm:text-xs outline-none focus:border-indigo-600"
        />
      </div>

      {loading ? (
        <div className="py-24 text-center text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Loading faculty list...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
          No faculty members matching the query.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((f) => (
            <div
              key={f.id}
              className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-foreground">{f.fullName}</h3>
                    <p className="text-[11px] text-muted-foreground">{f.designation}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="font-mono text-[10px] font-bold bg-muted px-2 py-0.5 rounded-md">
                      {f.employeeId}
                    </span>
                    {f.isShared && (
                      <span className="text-[9px] font-bold uppercase tracking-wider text-amber-600 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                        Shared
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1 text-xs pt-2 border-t border-border/70 text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5" />
                    <span className="truncate">{f.email}</span>
                  </div>
                  {f.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-3.5 w-3.5" />
                      <span>{f.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span className="font-medium text-foreground">{f.employmentType} Faculty</span>
                  </div>
                </div>
              </div>

              {/* Teaching Subjects */}
              <div className="pt-3 border-t border-border/60">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block mb-1.5">
                  Assigned Teaching Subjects
                </span>
                {f.teachingSubjects && f.teachingSubjects.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {f.teachingSubjects.map((ts, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md border border-border bg-muted/40 text-[10px] font-medium"
                      >
                        {ts.subject.code} ({ts.subject.name})
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="text-[11px] text-muted-foreground italic">No subject mapped</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
"use client";

import React, { useState } from "react";
import {
  FileCheck,
  Search,
  CheckCircle2,
  Clock,
  XCircle,
  FileText,
  AlertTriangle,
  User,
  Building,
} from "lucide-react";

interface VerificationTicket {
  id: string;
  ticketNumber: string;
  studentName: string;
  rollNumber: string;
  studentEmail: string;
  category: string;
  subcategory: string | null;
  urgency: string;
  description: string;
  status: string;
  createdAt: string;
  department: string;
  regNo: string;
}

interface Props {
  initialTickets: VerificationTicket[];
}

export function RegistrarVerificationConsole({ initialTickets }: Props) {
  const [tickets, setTickets] = useState<VerificationTicket[]>(initialTickets);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<"PENDING" | "RESOLVED" | "ALL">("PENDING");

  const filteredTickets = tickets.filter((t) => {
    const matchesSearch =
      t.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.rollNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeTab === "ALL") return matchesSearch;
    if (activeTab === "PENDING") {
      return matchesSearch && (t.status === "PENDING" || t.status === "IN_PROGRESS");
    }
    return matchesSearch && t.status === "RESOLVED";
  });

  return (
    <div className="space-y-6 text-foreground pb-12">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-sm">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-widest text-primary font-bold mb-1 block">
              Registrar Academic Credentials
            </span>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Bonafide & Verification Requests
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Process document attestation, degree verifications, and student bonafide applications
            </p>
          </div>

          <div className="flex overflow-x-auto max-w-full bg-muted p-1 rounded-xl border border-border text-xs font-bold gap-1 no-scrollbar shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab("PENDING")}
              className={`min-h-10 sm:min-h-0 px-3 py-1.5 rounded-lg transition cursor-pointer shrink-0 ${
                activeTab === "PENDING"
                  ? "bg-primary text-primary-foreground shadow-xs font-extrabold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Pending Triage
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("RESOLVED")}
              className={`min-h-10 sm:min-h-0 px-3 py-1.5 rounded-lg transition cursor-pointer shrink-0 ${
                activeTab === "RESOLVED"
                  ? "bg-primary text-primary-foreground shadow-xs font-extrabold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Attested & Resolved
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("ALL")}
              className={`min-h-10 sm:min-h-0 px-3 py-1.5 rounded-lg transition cursor-pointer shrink-0 ${
                activeTab === "ALL"
                  ? "bg-primary text-primary-foreground shadow-xs font-extrabold"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All Records
            </button>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by student name, roll, or request ID..."
          className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-card text-base sm:text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition"
        />
      </div>

      {/* Requests Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTickets.length === 0 ? (
          <div className="col-span-full py-16 text-center bg-card border border-border rounded-2xl text-muted-foreground text-xs font-medium shadow-sm">
            No verification requests found for this selection.
          </div>
        ) : (
          filteredTickets.map((t) => (
            <div
              key={t.id}
              className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-4 hover:border-primary/40 transition flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-primary px-2.5 py-1 rounded-lg bg-primary/10 border border-primary/20">
                    {t.ticketNumber}
                  </span>
                  <span
                    className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                      t.status === "RESOLVED"
                        ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                        : "bg-amber-500/10 text-amber-500 border border-amber-500/20"
                    }`}
                  >
                    {t.status}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-foreground">{t.studentName}</h3>
                  <p className="text-xs font-mono text-muted-foreground">
                    Roll: {t.rollNumber} · Reg: {t.regNo}
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-muted/40 border border-border text-xs text-muted-foreground leading-relaxed">
                  <p className="font-semibold text-foreground mb-1">
                    {t.subcategory || t.category} Application:
                  </p>
                  {t.description}
                </div>
              </div>

              <div className="pt-3 border-t border-border flex items-center justify-between text-[11px] text-muted-foreground font-mono">
                <span>{t.department}</span>
                <span>{new Date(t.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
"use client";

import React, { useState } from "react";
import { DirectiveDispatchModal } from "@/components/dean/DirectiveDispatchModal";
import { TicketHistoryTimeline } from "@/components/grievance/TicketHistoryTimeline";
import {
  Building2,
  Users,
  GraduationCap,
  ShieldAlert,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Search,
  Filter,
  Gavel,
} from "lucide-react";
import type {
  DeanMetrics,
  DepartmentHealth,
  CriticalGrievance,
  StaffAssignee,
} from "@/types/dean";

interface Props {
  metrics: DeanMetrics;
  departments: DepartmentHealth[];
  initialTickets: CriticalGrievance[];
  availableStaff: StaffAssignee[];
}

export function DeanDashboardView({
  metrics,
  departments,
  initialTickets,
  availableStaff,
}: Props) {
  const [criticalTickets, setCriticalTickets] = useState<CriticalGrievance[]>(initialTickets);
  const [selectedTicket, setSelectedTicket] = useState<CriticalGrievance | null>(null);
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>("ALL");
  const [expandedTicketId, setExpandedTicketId] = useState<string | null>(null);

  const handleDirectiveSuccess = (updated: CriticalGrievance) => {
    setCriticalTickets((prev) =>
      prev.map((t) => (t.id === updated.id ? { ...t, ...updated } : t))
    );
  };

  const filteredTickets = criticalTickets.filter((t) => {
    if (selectedDeptFilter === "ALL") return true;
    const descAndContext = `${t.context || ""} ${t.description || ""}`.toLowerCase();
    return descAndContext.includes(selectedDeptFilter.toLowerCase());
  });

  return (
    <div className="space-y-8">
      {/* Executive Metrics Overview */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
              <Building2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Academic Departments
              </span>
              <p className="text-xl sm:text-2xl font-black text-slate-900">{metrics.totalDepartments}</p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600 shrink-0">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Active Enrolled Students
              </span>
              <p className="text-xl sm:text-2xl font-black text-slate-900">{metrics.totalStudents}</p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600 shrink-0">
              <Users className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Academic Faculty Pool
              </span>
              <p className="text-xl sm:text-2xl font-black text-slate-900">{metrics.totalFaculty}</p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 shrink-0">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Escalated Grievances
              </span>
              <p className="text-xl sm:text-2xl font-black text-rose-600">{metrics.escalatedTicketsCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Departmental Governance Grid */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
            Departmental Governance Matrix
          </h3>
          <span className="text-xs text-slate-400">{departments.length} Units Operating</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {departments.map((dept) => (
            <div
              key={dept.id}
              className="p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3 hover:border-slate-300 transition"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-mono font-bold text-indigo-600 uppercase">
                    {dept.code}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 break-words">{dept.name}</h4>
                </div>
                <div className="text-left sm:text-right text-[11px] font-mono text-slate-500 shrink-0">
                  <span>{dept.facultyCount} Faculty</span> · <span>{dept.subjectCount} Courses</span>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-1 text-xs">
                <span className="text-slate-400">Head of Dept:</span>
                <span className="font-semibold text-slate-800 break-all">
                  {dept.hodName} {dept.hodEmail ? `(${dept.hodEmail})` : ""}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Dean Escalation Triage Console */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <h3 className="text-base font-extrabold text-slate-900">
              Critical & Escalated Interventions
            </h3>
            <p className="text-xs text-slate-500">
              Prioritized issues requiring Dean of Academic / Student Affairs directives
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="h-4 w-4 text-slate-400 shrink-0" />
            <select
              value={selectedDeptFilter}
              onChange={(e) => setSelectedDeptFilter(e.target.value)}
              className="flex-1 sm:flex-initial h-11 sm:h-9 px-3 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Departments Scope</option>
              {departments.map((d) => (
                <option key={d.code} value={d.name}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Mobile Escalation Cards */}
        <div className="md:hidden space-y-3">
          {filteredTickets.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-400 shadow-xs">
              No high-priority or escalated tickets matching selected filter.
            </div>
          ) : (
            filteredTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono font-bold text-indigo-600 block">{ticket.ticketNumber}</span>
                    <div className="font-bold text-slate-900 mt-0.5 break-words">{ticket.studentName}</div>
                    <div className="font-mono text-slate-400 text-[11px]">{ticket.rollNumber}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border border-slate-300 bg-slate-50 text-slate-700">
                      {ticket.status}
                    </span>
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        ticket.urgency === "CRITICAL"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {ticket.urgency}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1">
                  <span className="font-bold text-slate-800 block">{ticket.category}</span>
                  {ticket.context && (
                    <span className="text-[11px] text-indigo-600 block break-words">{ticket.context}</span>
                  )}
                  <div className="text-[11px] text-slate-600">
                    Assigned: {ticket.assignedStaff?.fullName || <span className="text-slate-400 italic">Unassigned</span>}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedTicketId(
                        expandedTicketId === ticket.id ? null : ticket.id
                      )
                    }
                    className="flex-1 min-h-10 text-xs font-bold text-slate-600 hover:text-slate-900 px-3 py-2 rounded-xl border border-slate-200 cursor-pointer"
                  >
                    {expandedTicketId === ticket.id ? "Close" : "Trail"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedTicket(ticket)}
                    className="flex-1 min-h-10 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    <Gavel className="h-3.5 w-3.5" />
                    <span>Issue Directive</span>
                  </button>
                </div>

                {expandedTicketId === ticket.id && (
                  <div className="pt-3 border-t border-slate-200 space-y-3 bg-slate-50/70 -mx-4 -mb-4 p-4 rounded-b-2xl">
                    <div>
                      <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Grievance Statement
                      </h5>
                      <p className="text-xs text-slate-800 bg-white p-3 rounded-xl border border-slate-200 leading-relaxed break-words">
                        {ticket.description}
                      </p>
                    </div>
                    {ticket.adminRemarks && (
                      <div>
                        <h5 className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 mb-1">
                          Current Administrative Remarks
                        </h5>
                        <p className="text-xs text-indigo-950 bg-indigo-50/60 p-3 rounded-xl border border-indigo-100 break-words">
                          {ticket.adminRemarks}
                        </p>
                      </div>
                    )}
                    <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Full Audit Transition History
                    </h5>
                    <TicketHistoryTimeline history={ticket.history || []} />
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[780px] text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Ticket</th>
                  <th className="py-3.5 px-4">Petitioner</th>
                  <th className="py-3.5 px-4">Subject & Context</th>
                  <th className="py-3.5 px-4">Urgency</th>
                  <th className="py-3.5 px-4">Assigned Officer</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Intervention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTickets.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      No high-priority or escalated tickets matching selected filter.
                    </td>
                  </tr>
                ) : (
                  filteredTickets.map((ticket) => (
                    <React.Fragment key={ticket.id}>
                      <tr className="hover:bg-slate-50/70 transition">
                        <td className="py-3.5 px-4 font-mono font-bold text-indigo-600">
                          {ticket.ticketNumber}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{ticket.studentName}</div>
                          <div className="font-mono text-slate-400 text-[11px]">{ticket.rollNumber}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-slate-800">{ticket.category}</span>
                          {ticket.context && (
                            <span className="text-[11px] text-indigo-600 block">{ticket.context}</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              ticket.urgency === "CRITICAL"
                                ? "bg-rose-100 text-rose-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {ticket.urgency}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 font-medium">
                          {ticket.assignedStaff?.fullName || (
                            <span className="text-slate-400 italic">Unassigned</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider border border-slate-300 bg-slate-50 text-slate-700">
                            {ticket.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTicketId(
                                expandedTicketId === ticket.id ? null : ticket.id
                              )
                            }
                            className="text-[11px] font-bold text-slate-600 hover:text-slate-900 px-2.5 py-1.5 rounded-lg border border-slate-200 cursor-pointer"
                          >
                            {expandedTicketId === ticket.id ? "Close" : "Trail"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedTicket(ticket)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-black text-white text-[11px] font-bold transition shadow-xs cursor-pointer"
                          >
                            <Gavel className="h-3 w-3" />
                            <span>Issue Directive</span>
                          </button>
                        </td>
                      </tr>

                      {expandedTicketId === ticket.id && (
                        <tr className="bg-slate-50/50">
                          <td colSpan={7} className="p-4 sm:px-8 border-t border-b border-slate-200">
                            <div className="mb-4">
                              <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                Grievance Statement
                              </h5>
                              <p className="text-xs text-slate-800 bg-white p-3.5 rounded-xl border border-slate-200 leading-relaxed">
                                {ticket.description}
                              </p>
                            </div>

                            {ticket.adminRemarks && (
                              <div className="mb-4">
                                <h5 className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 mb-1">
                                  Current Administrative Remarks
                                </h5>
                                <p className="text-xs text-indigo-950 bg-indigo-50/60 p-3 rounded-xl border border-indigo-100">
                                  {ticket.adminRemarks}
                                </p>
                              </div>
                            )}

                            <h5 className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                              Full Audit Transition History
                            </h5>
                            <TicketHistoryTimeline history={ticket.history || []} />
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Directive Modal Portal */}
      {selectedTicket && (
        <DirectiveDispatchModal
          ticket={selectedTicket}
          availableStaff={availableStaff}
          onSuccess={handleDirectiveSuccess}
          onClose={() => setSelectedTicket(null)}
        />
      )}
    </div>
  );
}
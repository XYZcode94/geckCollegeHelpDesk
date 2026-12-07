"use client";

import React, { useState } from "react";
import { MessScheduleViewer } from "@/components/hostel/MessScheduleViewer";
import { ResidentDetailsModal } from "@/components/hostel/ResidentDetailsModal";
import { TicketResolutionModal } from "@/components/grievance/TicketResolutionModal";
import {
  Building,
  Users,
  AlertTriangle,
  CheckCircle2,
  Search,
  BedDouble,
  ShieldCheck,
  UtensilsCrossed,
  Layers,
} from "lucide-react";
import type {
  HostelFacility,
  ResidentStudent,
  MessMenuDay,
  HostelMetrics,
  HostelTicket,
} from "@/types/hostel";

interface Props {
  metrics: HostelMetrics;
  hostels: HostelFacility[];
  initialResidents: ResidentStudent[];
  menus: MessMenuDay[];
  initialTickets: HostelTicket[];
  staffScope: string | null;
}

export function HostelDeskView({
  metrics,
  hostels,
  initialResidents,
  menus,
  initialTickets,
  staffScope,
}: Props) {
  const [residents, setResidents] = useState<ResidentStudent[]>(initialResidents);
  const [tickets, setTickets] = useState<HostelTicket[]>(initialTickets);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedHostelFilter, setSelectedHostelFilter] = useState<string>("ALL");
  const [activeTab, setActiveTab] = useState<"residents" | "mess" | "complaints">("residents");

  const [inspectedResident, setInspectedResident] = useState<ResidentStudent | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<HostelTicket | null>(null);

  const hostelCodes = hostels.map((h) => h.code);
  const occupancyPercentage = metrics.totalCapacity > 0
    ? Math.min(100, Math.round((metrics.totalResidents / metrics.totalCapacity) * 100))
    : 0;

  const handleTicketResolved = (updated: any) => {
    setTickets((prev) => prev.map((t) => (t.id === updated.id ? { ...t, ...updated } : t)));
  };

  const filteredResidents = residents.filter((r) => {
    const matchesHostel =
      selectedHostelFilter === "ALL"
        ? true
        : r.hostelName.toLowerCase().includes(selectedHostelFilter.toLowerCase());

    const q = searchQuery.toLowerCase();
    const matchesSearch =
      r.fullName.toLowerCase().includes(q) ||
      r.rollNo.toLowerCase().includes(q) ||
      (r.roomNumber && r.roomNumber.toLowerCase().includes(q)) ||
      r.department.toLowerCase().includes(q);

    return matchesHostel && matchesSearch;
  });

  return (
    <div className="space-y-8">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-50 text-indigo-600">
              <Building className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Monitored Hostels
              </span>
              <p className="text-2xl font-black text-slate-900">{metrics.monitoredHostelsCount}</p>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Active Residents
              </span>
              <p className="text-2xl font-black text-slate-900">{metrics.totalResidents}</p>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
              <BedDouble className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Campus Bed Density
              </span>
              <p className="text-2xl font-black text-emerald-600">{occupancyPercentage}%</p>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Active Maintenance
              </span>
              <p className="text-2xl font-black text-slate-900">{metrics.pendingTicketsCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Hostel Blocks Capacity Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {hostels.map((h) => {
          const hostelResidentCount = residents.filter((r) =>
            r.hostelName.toLowerCase().includes(h.name.toLowerCase()) ||
            r.hostelName.toLowerCase().includes(h.code.toLowerCase())
          ).length;
          const pct = h.capacity > 0 ? Math.round((hostelResidentCount / h.capacity) * 100) : 0;

          return (
            <div key={h.id} className="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase text-indigo-600">
                    {h.code}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">{h.name}</h4>
                </div>
                <span className="text-xs font-mono font-bold text-slate-600">
                  {hostelResidentCount} / {h.capacity} Beds
                </span>
              </div>

              {/* Live Occupancy Gauge */}
              <div className="space-y-1">
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      pct > 90 ? "bg-rose-500" : pct > 70 ? "bg-amber-500" : "bg-emerald-500"
                    }`}
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-semibold text-slate-400">
                  <span>Capacity Utilization</span>
                  <span>{pct}% Allocated</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3 border-b border-slate-200 pb-3">
        <div className="flex overflow-x-auto max-w-full bg-slate-100 p-1 rounded-xl text-xs font-bold gap-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab("residents")}
            className={`min-h-10 sm:min-h-0 px-3.5 sm:px-4 py-2 rounded-lg transition cursor-pointer shrink-0 ${
              activeTab === "residents"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Resident Roster ({residents.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("mess")}
            className={`min-h-10 sm:min-h-0 px-3.5 sm:px-4 py-2 rounded-lg transition cursor-pointer shrink-0 ${
              activeTab === "mess"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Mess Timetables
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("complaints")}
            className={`min-h-10 sm:min-h-0 px-3.5 sm:px-4 py-2 rounded-lg transition cursor-pointer shrink-0 ${
              activeTab === "complaints"
                ? "bg-white text-slate-900 shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Hostel Complaints ({tickets.length})
          </button>
        </div>

        {staffScope && (
          <div className="text-xs text-slate-500 font-semibold flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Assigned Jurisdiction: <strong>{staffScope}</strong></span>
          </div>
        )}
      </div>

      {/* Resident Roster Tab */}
      {activeTab === "residents" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between gap-3">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by student name, roll number, room..."
                className="w-full h-11 sm:h-10 pl-10 pr-4 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <select
              value={selectedHostelFilter}
              onChange={(e) => setSelectedHostelFilter(e.target.value)}
              className="h-11 sm:h-10 px-3 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="ALL">All Monitored Blocks</option>
              {hostels.map((h) => (
                <option key={h.code} value={h.name}>
                  {h.name} ({h.code})
                </option>
              ))}
            </select>
          </div>

          {/* Mobile Resident Roster Cards */}
          <div className="md:hidden space-y-3">
            {filteredResidents.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white py-12 px-4 text-center text-slate-400 text-xs shadow-xs">
                No residents found matching the search criteria.
              </div>
            ) : (
              filteredResidents.map((student) => (
                <div key={student.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 break-words">{student.fullName}</p>
                      <p className="font-mono text-slate-600">{student.rollNo}</p>
                    </div>
                    <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded shrink-0">
                      {student.roomNumber ? `Room ${student.roomNumber}` : "—"}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 space-y-0.5">
                    <p className="font-semibold text-slate-700">{student.hostelName}</p>
                    <p>{student.department} (Sem {student.currentSemester})</p>
                    <p className="font-mono font-bold text-rose-600">SOS: {student.emergencyContact || "—"}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectedResident(student)}
                    className="w-full min-h-11 px-3 py-2 rounded-xl border border-slate-200 font-bold text-xs text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                  >
                    View Dossier
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Desktop Resident Roster Table */}
          <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left border-collapse text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="py-3.5 px-4">Resident Name</th>
                    <th className="py-3.5 px-4">Roll Number</th>
                    <th className="py-3.5 px-4">Hostel Block</th>
                    <th className="py-3.5 px-4">Room No</th>
                    <th className="py-3.5 px-4">Academic Dept</th>
                    <th className="py-3.5 px-4">Emergency SOS</th>
                    <th className="py-3.5 px-4 text-right">Dossier</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredResidents.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-400">
                        No residents found matching the search criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredResidents.map((student) => (
                      <tr key={student.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3.5 px-4 font-bold text-slate-900">
                          {student.fullName}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600">
                          {student.rollNo}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-slate-700">
                          {student.hostelName}
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                          {student.roomNumber ? `Room ${student.roomNumber}` : "—"}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {student.department} (Sem {student.currentSemester})
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-rose-600">
                          {student.emergencyContact || "—"}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setInspectedResident(student)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 font-bold text-[11px] text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Mess Timetables Tab */}
      {activeTab === "mess" && (
        <MessScheduleViewer menus={menus} hostelCodes={hostelCodes} />
      )}

      {/* Hostel Complaints Tab */}
      {activeTab === "complaints" && (
        <>
          {/* Mobile Hostel Complaints Cards */}
          <div className="md:hidden space-y-3">
            {tickets.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white py-12 px-4 text-center text-slate-400 text-xs shadow-xs">
                No complaints currently logged for your residential scope.
              </div>
            ) : (
              tickets.map((ticket) => (
                <div key={ticket.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-indigo-600">{ticket.ticketNumber}</span>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                          ticket.urgency === "CRITICAL"
                            ? "bg-rose-100 text-rose-800"
                            : ticket.urgency === "HIGH"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {ticket.urgency}
                      </span>
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border border-slate-300 bg-slate-50 text-slate-700">
                        {ticket.status}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="font-bold text-slate-900">{ticket.studentName}</div>
                    <div className="text-[11px] font-mono text-slate-500">{ticket.rollNumber}</div>
                  </div>
                  <div>
                    <span className="font-bold text-slate-800">{ticket.category}</span>
                    {ticket.context && (
                      <span className="text-[11px] text-slate-500 block">{ticket.context}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedTicket(ticket)}
                    className="w-full min-h-11 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition shadow-xs cursor-pointer"
                  >
                    Resolve
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Desktop Hostel Complaints Table */}
          <div className="hidden md:block rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Ticket</th>
                  <th className="py-3.5 px-4">Student</th>
                  <th className="py-3.5 px-4">Subject & Context</th>
                  <th className="py-3.5 px-4">Urgency</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tickets.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400">
                      No complaints currently logged for your residential scope.
                    </td>
                  </tr>
                ) : (
                  tickets.map((ticket) => (
                    <tr key={ticket.id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-indigo-600">
                        {ticket.ticketNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{ticket.studentName}</div>
                        <div className="text-[11px] font-mono text-slate-500">{ticket.rollNumber}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-800">{ticket.category}</span>
                        {ticket.context && (
                          <span className="text-[11px] text-slate-500 block">{ticket.context}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            ticket.urgency === "CRITICAL"
                              ? "bg-rose-100 text-rose-800"
                              : ticket.urgency === "HIGH"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {ticket.urgency}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border border-slate-300 bg-slate-50 text-slate-700">
                          {ticket.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedTicket(ticket)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] transition shadow-xs cursor-pointer"
                        >
                          Resolve
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Dossier Modal */}
      {inspectedResident && (
        <ResidentDetailsModal
          resident={inspectedResident}
          onClose={() => setInspectedResident(null)}
        />
      )}

      {/* Ticket Directive Modal */}
      {selectedTicket && (
        <TicketResolutionModal
          ticket={selectedTicket as any}
          endpoint="/api/staff/hostel/complaints"
          onSuccess={handleTicketResolved}
          onClose={() => setSelectedTicket(null)}
        />
      )}
    </div>
  );
}
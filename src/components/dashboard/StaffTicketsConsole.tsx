"use client";

import React, { useState } from "react";
import { TicketHistoryTimeline } from "@/components/grievance/TicketHistoryTimeline";
import { TicketResolutionModal } from "@/components/grievance/TicketResolutionModal";
import type { GrievanceStatus, GrievanceTicketDetail } from "@/types/client";

interface Props {
  initialTickets: GrievanceTicketDetail[];
  patchEndpoint: string;
  roleTitle: string;
}

export function StaffTicketsConsole({ initialTickets, patchEndpoint, roleTitle }: Props) {
  const [tickets, setTickets] = useState<GrievanceTicketDetail[]>(initialTickets);
  const [selectedTicket, setSelectedTicket] = useState<GrievanceTicketDetail | null>(null);
  const [activeTab, setActiveTab] = useState<"ALL" | GrievanceStatus>("ALL");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleUpdate = (updatedTicket: GrievanceTicketDetail) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === updatedTicket.id ? { ...t, ...updatedTicket } : t))
    );
  };

  const filteredTickets = tickets.filter((t) =>
    activeTab === "ALL" ? true : t.status === activeTab
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{roleTitle} Desk</h2>
          <p className="text-sm text-slate-500">Live ticket management and scoped state audit trail</p>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-semibold overflow-x-auto max-w-full w-full sm:w-auto gap-1">
          {(["ALL", "PENDING", "IN_PROGRESS", "RESOLVED"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`min-h-10 sm:min-h-8 px-3 py-1.5 rounded-md whitespace-nowrap transition shrink-0 cursor-pointer ${
                activeTab === tab ? "bg-white text-indigo-600 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Ticket Cards */}
      <div className="md:hidden space-y-3">
        {filteredTickets.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-400 shadow-sm">
            No tickets found matching current view.
          </div>
        ) : (
          filteredTickets.map((ticket) => (
            <div
              key={ticket.id}
              className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-mono font-semibold text-indigo-600 block">
                    {ticket.ticketNumber}
                  </span>
                  <div className="font-semibold text-slate-900 mt-0.5 break-words">{ticket.studentName}</div>
                  <div className="text-[11px] text-slate-400 font-mono">{ticket.rollNumber}</div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border bg-slate-50 text-slate-700 border-slate-300">
                    {ticket.status}
                  </span>
                  <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                    ticket.urgency === "CRITICAL" ? "bg-rose-100 text-rose-800" :
                    ticket.urgency === "HIGH" ? "bg-amber-100 text-amber-800" :
                    "bg-slate-100 text-slate-700"
                  }`}>
                    {ticket.urgency}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100">
                <span className="font-medium text-slate-700">{ticket.category}</span>
                {ticket.subcategory && (
                  <span className="text-[11px] text-slate-400 block">{ticket.subcategory}</span>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                <button
                  onClick={() => setExpandedId(expandedId === ticket.id ? null : ticket.id)}
                  className="flex-1 min-h-10 text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 px-3 py-2 rounded-lg cursor-pointer"
                >
                  {expandedId === ticket.id ? "Hide History" : "History"}
                </button>
                <button
                  onClick={() => setSelectedTicket(ticket)}
                  className="flex-1 min-h-10 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-2 rounded-lg cursor-pointer"
                >
                  Resolve
                </button>
              </div>

              {expandedId === ticket.id && (
                <div className="pt-3 border-t border-slate-200 space-y-3 bg-slate-50/70 -mx-4 -mb-4 p-4 rounded-b-xl">
                  <div>
                    <h4 className="text-[11px] font-semibold text-slate-400 uppercase mb-1">Issue Description</h4>
                    <p className="text-slate-700 text-xs bg-white p-3 rounded-lg border border-slate-200 break-words">
                      {ticket.description}
                    </p>
                  </div>
                  <h4 className="text-[11px] font-semibold text-slate-400 uppercase">Audit Transition Trail</h4>
                  <TicketHistoryTimeline history={ticket.history || []} />
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="py-3 px-4">Ticket</th>
                <th className="py-3 px-4">Student</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Urgency</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No tickets found matching current view.
                  </td>
                </tr>
              ) : (
                filteredTickets.map((ticket) => (
                  <React.Fragment key={ticket.id}>
                    <tr className="hover:bg-slate-50/75 transition">
                      <td className="py-3.5 px-4 font-mono font-semibold text-indigo-600">
                        {ticket.ticketNumber}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-900">{ticket.studentName}</div>
                        <div className="text-xs text-slate-400 font-mono">{ticket.rollNumber}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-medium text-slate-700">{ticket.category}</span>
                        {ticket.subcategory && (
                          <span className="text-xs text-slate-400 block">{ticket.subcategory}</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`text-xs px-2 py-0.5 rounded font-semibold ${
                          ticket.urgency === "CRITICAL" ? "bg-rose-100 text-rose-800" :
                          ticket.urgency === "HIGH" ? "bg-amber-100 text-amber-800" :
                          "bg-slate-100 text-slate-700"
                        }`}>
                          {ticket.urgency}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full border bg-slate-50 text-slate-700 border-slate-300">
                          {ticket.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => setExpandedId(expandedId === ticket.id ? null : ticket.id)}
                          className="text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 px-2.5 py-1.5 rounded-lg"
                        >
                          {expandedId === ticket.id ? "Hide History" : "History"}
                        </button>
                        <button
                          onClick={() => setSelectedTicket(ticket)}
                          className="text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-lg"
                        >
                          Resolve
                        </button>
                      </td>
                    </tr>
                    {expandedId === ticket.id && (
                      <tr className="bg-slate-50/50">
                        <td colSpan={6} className="p-4 sm:px-8 border-t border-b border-slate-200">
                          <div className="mb-4">
                            <h4 className="text-xs font-semibold text-slate-400 uppercase mb-1">Issue Description</h4>
                            <p className="text-slate-700 text-sm bg-white p-3 rounded-lg border border-slate-200">
                              {ticket.description}
                            </p>
                          </div>
                          <h4 className="text-xs font-semibold text-slate-400 uppercase mb-3">Audit Transition Trail</h4>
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

      {selectedTicket && (
        <TicketResolutionModal
          ticket={selectedTicket}
          endpoint={patchEndpoint}
          onSuccess={handleUpdate}
          onClose={() => setSelectedTicket(null)}
        />
      )}
    </div>
  );
}
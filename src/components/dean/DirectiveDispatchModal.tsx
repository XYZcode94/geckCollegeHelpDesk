"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import { ShieldAlert, Send, X, AlertCircle, CheckCircle2, UserCheck } from "lucide-react";
import type { CriticalGrievance, GrievanceStatus, StaffAssignee } from "@/types/dean";

interface Props {
  ticket: CriticalGrievance;
  availableStaff: StaffAssignee[];
  onSuccess: (updated: CriticalGrievance) => void;
  onClose: () => void;
}

export function DirectiveDispatchModal({
  ticket,
  availableStaff,
  onSuccess,
  onClose,
}: Props) {
  const [status, setStatus] = useState<GrievanceStatus>(ticket.status);
  const [assignedTo, setAssignedTo] = useState<string>(ticket.assignedStaff?.id || "");
  const [directiveRemarks, setDirectiveRemarks] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!directiveRemarks.trim()) {
      setError("An executive directive note or resolution order is mandatory.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetcher<{ success: boolean; data: CriticalGrievance }>(
        "/api/staff/registrar/complaints",
        {
          method: "PATCH",
          body: JSON.stringify({
            ticketId: ticket.id,
            status,
            assignedTo: assignedTo || null,
            adminRemarks: `[DEAN DIRECTIVE]: ${directiveRemarks.trim()}`,
          }),
        }
      );

      onSuccess(response.data);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to dispatch executive directive.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-xl rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold tracking-tight">Executive Dean Directive</h3>
              <p className="text-xs font-mono text-slate-400">{ticket.ticketNumber}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Incident Summary Card */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
            <div className="flex justify-between items-center">
              <span className="font-bold text-slate-900">{ticket.studentName} ({ticket.rollNumber})</span>
              <span className="px-2 py-0.5 rounded font-extrabold text-[10px] bg-rose-100 text-rose-800 border border-rose-200">
                {ticket.urgency}
              </span>
            </div>
            <p className="text-slate-600 line-clamp-2 leading-relaxed">{ticket.description}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Status Transition */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Institutional State
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as GrievanceStatus)}
                className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="IN_PROGRESS">IN_PROGRESS (Under Active Review)</option>
                <option value="ESCALATED">ESCALATED (Institutional Hearing)</option>
                <option value="RESOLVED">RESOLVED (Directive Enforced)</option>
                <option value="REJECTED">REJECTED (Groundless / Closed)</option>
              </select>
            </div>

            {/* Reassign Investigator / Authority */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
                Delegated Officer
              </label>
              <div className="relative">
                <select
                  value={assignedTo}
                  onChange={(e) => setAssignedTo(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-slate-300 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">-- No Direct Assignee --</option>
                  {availableStaff.map((staff) => (
                    <option key={staff.id} value={staff.id}>
                      {staff.fullName} ({staff.role})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Executive Directives Textarea */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Binding Directive / Administrative Orders
            </label>
            <textarea
              rows={4}
              required
              value={directiveRemarks}
              onChange={(e) => setDirectiveRemarks(e.target.value)}
              placeholder="State disciplinary findings, instructions to HOD/Registrar, or remedial actions..."
              className="w-full p-3 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 leading-relaxed placeholder:text-slate-400"
            />
          </div>

          {/* Controls */}
          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-800 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                "Authorizing..."
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Issue Dean Directive</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
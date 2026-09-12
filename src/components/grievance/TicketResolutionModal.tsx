"use client";

import React, { useState } from "react";
import { fetcher } from "@/lib/api-client";
import type { GrievanceStatus, GrievanceTicketDetail } from "@/types/client";

interface Props {
  ticket: GrievanceTicketDetail;
  endpoint: string; // e.g. "/api/staff/hod/complaints" or "/api/staff/dean/escalations"
  onSuccess: (updated: GrievanceTicketDetail) => void;
  onClose: () => void;
}

export function TicketResolutionModal({ ticket, endpoint, onSuccess, onClose }: Props) {
  const [status, setStatus] = useState<GrievanceStatus>(ticket.status);
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetcher<{ success: boolean; data: GrievanceTicketDetail }>(endpoint, {
        method: "PATCH",
        body: JSON.stringify({
          ticketId: ticket.id,
          status,
          adminRemarks: remarks.trim() || undefined,
        }),
      });

      onSuccess(response.data);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to update ticket status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg overflow-hidden border border-slate-200">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="text-base font-semibold text-slate-800">
            Directive / Update: <span className="text-indigo-600 font-mono">{ticket.ticketNumber}</span>
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-lg">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 text-sm bg-rose-50 border border-rose-200 text-rose-700 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
              Transition Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as GrievanceStatus)}
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm font-medium focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            >
              <option value="PENDING">PENDING</option>
              <option value="IN_PROGRESS">IN_PROGRESS</option>
              <option value="RESOLVED">RESOLVED</option>
              <option value="REJECTED">REJECTED</option>
              <option value="ESCALATED">ESCALATED</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
              Remarks / Resolution Notes
            </label>
            <textarea
              rows={4}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="State clear reasons, assigned tasks, or action steps..."
              className="w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 rounded-lg transition"
            >
              {loading ? "Recording..." : "Apply Status & Direct"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
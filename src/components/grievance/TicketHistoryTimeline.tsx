import React from "react";
import type { GrievanceHistoryEntry, GrievanceStatus } from "@/types/client";

const STATUS_BADGES: Record<GrievanceStatus, string> = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-300",
  IN_PROGRESS: "bg-blue-100 text-blue-800 border-blue-300",
  RESOLVED: "bg-emerald-100 text-emerald-800 border-emerald-300",
  REJECTED: "bg-rose-100 text-rose-800 border-rose-300",
  ESCALATED: "bg-purple-100 text-purple-800 border-purple-300",
};

export function TicketHistoryTimeline({ history }: { history: GrievanceHistoryEntry[] }) {
  if (!history || history.length === 0) {
    return <p className="text-sm text-slate-500 italic">No transition events recorded.</p>;
  }

  return (
    <div className="flow-root">
      <ul className="-mb-8">
        {history.map((event, idx) => (
          <li key={event.id || idx}>
            <div className="relative pb-8">
              {idx !== history.length - 1 && (
                <span
                  className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200"
                  aria-hidden="true"
                />
              )}
              <div className="relative flex space-x-3 items-start">
                <div className="h-8 w-8 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center ring-8 ring-white shrink-0">
                  <span className="text-xs font-bold text-slate-600">
                    {event.actorRole.slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <div className="min-w-0 flex-1 pt-1 flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                  <div className="min-w-0">
                    <p className="text-sm text-slate-800 flex flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-slate-900">{event.actorName}</span>
                      <span className="text-xs font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {event.actorRole}
                      </span>
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                      <span className={`px-2 py-0.5 rounded-full border ${STATUS_BADGES[event.fromStatus]}`}>
                        {event.fromStatus}
                      </span>
                      <span className="text-slate-400">→</span>
                      <span className={`px-2 py-0.5 rounded-full border ${STATUS_BADGES[event.toStatus]}`}>
                        {event.toStatus}
                      </span>
                    </div>
                    {event.remarks && (
                      <p className="mt-2 text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded p-2.5 break-words">
                        {event.remarks}
                      </p>
                    )}
                  </div>
                  <div className="text-left sm:text-right text-xs whitespace-nowrap text-slate-400 shrink-0">
                    {new Date(event.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
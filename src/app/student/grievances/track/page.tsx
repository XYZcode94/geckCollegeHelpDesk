"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, AlertTriangle, CheckCircle2, Clock, XCircle } from "lucide-react";

export default function GrievanceTrackingPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const res = await fetch("/api/student/grievances", { cache: "no-store" });
        const data = await res.json();

        if (!res.ok || !data.success) throw new Error(data.message);
        
        setTickets(data.tickets);
      } catch (err: any) {
        setError(err.message || "Failed to load tickets.");
      } finally {
        setLoading(false);
      }
    };

    fetchTickets();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "RESOLVED": return <span className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 border px-2.5 py-0.5 rounded-full flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> Resolved</span>;
      case "IN_PROGRESS": return <span className="bg-blue-500/10 text-blue-600 border-blue-500/20 border px-2.5 py-0.5 rounded-full flex items-center gap-1"><Clock className="w-3 h-3"/> Reviewing</span>;
      case "REJECTED": return <span className="bg-destructive/10 text-destructive border-destructive/20 border px-2.5 py-0.5 rounded-full flex items-center gap-1"><XCircle className="w-3 h-3"/> Rejected</span>;
      default: return <span className="bg-amber-500/10 text-amber-600 border-amber-500/20 border px-2.5 py-0.5 rounded-full flex items-center gap-1"><AlertTriangle className="w-3 h-3"/> Pending</span>;
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-background"><Loader2 className="h-8 w-8 animate-spin text-indigo-600"/></div>;

  return (
    <div className="min-h-screen bg-background py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
          <div className="min-w-0">
            <Link href="/student/profile" className="inline-flex items-center gap-1.5 min-h-10 text-xs font-semibold text-muted-foreground hover:text-indigo-600 mb-2">
              <ArrowLeft className="h-4 w-4" /> Back to Dashboard
            </Link>
            <h1 className="text-2xl font-bold text-foreground">Grievance Tracking</h1>
            <p className="text-sm text-muted-foreground">Monitor the status of your submitted tickets.</p>
          </div>
          <Link href="/student/grievances/new" className="min-h-11 inline-flex items-center justify-center bg-indigo-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:bg-indigo-700 text-center shrink-0">
            + File New Grievance
          </Link>
        </div>

        {error ? (
          <div className="p-4 rounded-xl border border-destructive/20 bg-destructive/10 text-destructive text-sm">{error}</div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-16 bg-card border border-dashed border-border rounded-3xl">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500/50 mb-3" />
            <h3 className="text-lg font-bold text-foreground">No Tickets Found</h3>
            <p className="text-sm text-muted-foreground mt-1">You haven't filed any grievances yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <div key={ticket.id} className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <span className="font-mono text-sm font-bold bg-muted px-2.5 py-1 rounded-lg border border-border break-all">{ticket.ticketNumber}</span>
                    <span className="text-xs font-semibold text-muted-foreground">{new Date(ticket.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="text-xs font-bold self-start sm:self-center">
                    {getStatusBadge(ticket.status)}
                  </div>
                </div>
                
                <div>
                  <div className="flex flex-wrap gap-2 mb-2">
                    <span className="text-[10px] font-bold uppercase bg-indigo-600/10 text-indigo-600 px-2 py-0.5 rounded">{ticket.context}</span>
                    <span className="text-[10px] font-bold uppercase bg-muted text-muted-foreground px-2 py-0.5 rounded">{ticket.category}</span>
                  </div>
                  <p className="text-sm text-foreground whitespace-pre-wrap">{ticket.description}</p>
                </div>

                {ticket.adminRemarks && (
                  <div className="bg-muted/50 border border-border p-4 rounded-xl mt-4">
                    <span className="text-xs font-bold text-foreground block mb-1">Admin Response:</span>
                    <p className="text-sm text-muted-foreground italic">"{ticket.adminRemarks}"</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
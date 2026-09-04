"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  PlusCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface Incident {
  id: string;
  incidentNumber: string;
  title: string;
  location: string;
  severity: string;
  description: string;
  status: string;
  createdAt: string;
  reportedBy?: { fullName: string; designation: string } | null;
}

export default function SecurityIncidentsPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [logging, setLogging] = useState(false);

  const [form, setForm] = useState({
    title: "",
    location: "",
    severity: "MEDIUM",
    description: "",
  });

  const fetchIncidents = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/staff/security/incidents");
      const json = await res.json();
      if (res.ok && json.success) {
        setIncidents(json.data);
      }
    } catch (err) {
      console.error("Failed to load incidents:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLogging(true);
    try {
      const res = await fetch("/api/staff/security/incidents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setShowModal(false);
        setForm({ title: "", location: "", severity: "MEDIUM", description: "" });
        fetchIncidents();
      }
    } catch (err) {
      console.error("Failed to report incident:", err);
    } finally {
      setLogging(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground">Campus Security Incident Reports</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Log physical security events, gate alerts, and watchman observation logs
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-sm transition"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            <span>Report Incident</span>
          </button>
          <button onClick={fetchIncidents} className="p-2 rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground">
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-24 text-center text-xs text-muted-foreground">
          <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2 text-indigo-600" />
          Loading security logs...
        </div>
      ) : incidents.length === 0 ? (
        <div className="p-8 border border-dashed border-border rounded-xl text-center text-xs text-muted-foreground">
          No security incidents on record. Campus perimeter secure.
        </div>
      ) : (
        <div className="space-y-3">
          {incidents.map((inc) => (
            <div
              key={inc.id}
              className="p-5 rounded-2xl border border-border bg-card shadow-sm space-y-2"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold">{inc.incidentNumber}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      inc.severity === "CRITICAL" || inc.severity === "HIGH"
                        ? "bg-rose-500/10 text-rose-600"
                        : "bg-amber-500/10 text-amber-600"
                    }`}
                  >
                    {inc.severity}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-semibold px-2 py-0.5 rounded bg-muted">
                    {inc.location}
                  </span>
                </div>
                <span className="text-[10px] text-muted-foreground">
                  {new Date(inc.createdAt).toLocaleString()}
                </span>
              </div>

              <h3 className="text-xs font-bold text-foreground">{inc.title}</h3>
              <p className="text-xs text-muted-foreground whitespace-pre-wrap">{inc.description}</p>

              {inc.reportedBy && (
                <p className="text-[11px] text-muted-foreground pt-1">
                  Reported by: {inc.reportedBy.fullName} ({inc.reportedBy.designation})
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="rounded-3xl border border-border bg-card p-6 shadow-2xl max-w-md w-full space-y-4">
            <h3 className="text-sm font-bold">Report Security Incident</h3>
            <form onSubmit={handleCreate} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Incident Headline *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Unauthorized entry attempt at North Boundary"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background outline-none focus:border-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-semibold text-muted-foreground block mb-1">Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Gate 2 / Academic Block C"
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="font-semibold text-muted-foreground block mb-1">Severity</label>
                  <select
                    value={form.severity}
                    onChange={(e) => setForm({ ...form, severity: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-border bg-background outline-none focus:border-indigo-600"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-muted-foreground block mb-1">Incident Description *</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Provide precise observation details, involved parties, or immediate guard action taken..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full p-3 rounded-xl border border-border bg-background outline-none focus:border-indigo-600 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-3 py-1.5 rounded-xl border border-border bg-background hover:bg-muted text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={logging}
                  className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
                >
                  {logging ? "Submitting..." : "Submit Incident Report"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
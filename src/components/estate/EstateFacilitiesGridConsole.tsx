"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Building2,
  RefreshCw,
  Power,
  Activity,
  Plus,
  Edit2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";

export interface CampusFacility {
  id: string;
  facilityId: string;
  facilityName: string;
  currentDetail: string;
  status: string;
  updatedAt: string;
}

interface Props {
  initialFacilities: CampusFacility[];
}

export function EstateFacilitiesGridConsole({ initialFacilities }: Props) {
  const [facilities, setFacilities] = useState<CampusFacility[]>(initialFacilities);
  const [editingItem, setEditingItem] = useState<CampusFacility | null>(null);
  const [newDetail, setNewDetail] = useState("");
  const [saving, setSaving] = useState(false);

  const cycleStatus = async (facilityId: string, currentStatus: string) => {
    const nextStatus =
      currentStatus === "Operational"
        ? "Maintenance"
        : currentStatus === "Maintenance"
        ? "Offline"
        : "Operational";

    setFacilities((prev) =>
      prev.map((f) => (f.facilityId === facilityId ? { ...f, status: nextStatus } : f))
    );

    try {
      await fetch("/api/staff/estate/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ facilityId, status: nextStatus }),
      });
    } catch (err) {
      console.error("Failed to mutate facility status:", err);
    }
  };

  const handleUpdateDetail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    setSaving(true);
    try {
      const res = await fetch("/api/staff/estate/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          facilityId: editingItem.facilityId,
          status: editingItem.status,
          currentDetail: newDetail,
        }),
      });

      if (res.ok) {
        setFacilities((prev) =>
          prev.map((f) =>
            f.facilityId === editingItem.facilityId
              ? { ...f, currentDetail: newDetail, updatedAt: new Date().toISOString() }
              : f
          )
        );
        setEditingItem(null);
      }
    } catch (err) {
      console.error("Failed to update facility detail:", err);
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === "operational" || s === "active") {
      return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
    }
    if (s === "maintenance") {
      return "bg-amber-500/10 text-amber-500 border-amber-500/20";
    }
    return "bg-rose-500/10 text-rose-500 border-rose-500/20";
  };

  return (
    <div className="space-y-6 text-foreground pb-12">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <span className="text-[10px] font-mono uppercase tracking-widest text-primary font-bold mb-1 block">
              Campus Operations & Utilities
            </span>
            <h1 className="text-xl sm:text-3xl font-black tracking-tight text-foreground">
              Campus Facilities & Infrastructure Grid
            </h1>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Real-time operational telemetry and status broadcast for labs, power, and utility points
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground bg-muted p-2.5 rounded-xl border border-border self-start sm:self-center shrink-0">
            <Activity className="h-4 w-4 text-primary shrink-0" />
            <span>Monitored Nodes: {facilities.length}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {facilities.map((f) => (
          <div
            key={f.id}
            className="p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-xs space-y-4 hover:border-primary/40 transition flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <span className="font-mono text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-md bg-muted text-muted-foreground border border-border">
                  {f.facilityId}
                </span>
                <button
                  type="button"
                  onClick={() => cycleStatus(f.facilityId, f.status)}
                  className={`min-h-9 sm:min-h-7 px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border cursor-pointer transition ${getStatusBadge(
                    f.status
                  )}`}
                  title="Click to cycle status: Operational -> Maintenance -> Offline"
                >
                  {f.status}
                </button>
              </div>

              <div>
                <h3 className="text-sm font-bold text-foreground">{f.facilityName}</h3>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                  {f.currentDetail}
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
              <span className="font-mono text-[10px] text-muted-foreground">
                {new Date(f.updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
              <button
                type="button"
                onClick={() => {
                  setEditingItem(f);
                  setNewDetail(f.currentDetail);
                }}
                className="min-h-9 sm:min-h-7 inline-flex items-center gap-1 px-2 font-semibold text-primary hover:underline cursor-pointer"
              >
                <Edit2 className="h-3 w-3" />
                <span>Edit Note</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <form
            onSubmit={handleUpdateDetail}
            className="w-full max-w-lg max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xl space-y-4"
          >
            <div>
              <span className="text-[10px] font-mono text-primary font-bold uppercase tracking-wider">
                Telemetry Log Mutation
              </span>
              <h3 className="text-base font-bold text-foreground mt-1">
                Edit {editingItem.facilityName} Details
              </h3>
            </div>

            <div>
              <label className="text-xs font-semibold text-muted-foreground block mb-1">
                Operational Broadcast Note
              </label>
              <textarea
                value={newDetail}
                onChange={(e) => setNewDetail(e.target.value)}
                rows={3}
                required
                className="w-full p-3 rounded-xl border border-border bg-background text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="min-h-11 sm:min-h-9 px-4 py-2 rounded-xl text-xs font-bold border border-border bg-muted hover:bg-muted/80 text-foreground cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="min-h-11 sm:min-h-9 px-4 py-2 rounded-xl text-xs font-bold bg-primary text-primary-foreground hover:opacity-90 transition cursor-pointer"
              >
                {saving ? "Saving..." : "Update Notice"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
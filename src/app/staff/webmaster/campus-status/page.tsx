"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Radio,
  Save,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  ExternalLink,
  Stethoscope,
  BookOpen,
  Utensils,
  ShieldAlert,
  ArrowRight,
  Building,
  X,
  ChevronRight,
} from "lucide-react";
import { normalizeCampusDestination } from "@/lib/campusStatus";

interface StatusCard {
  id: string;
  facilityName: string;
  currentDetail: string;
  status: string;
  route: string;
}

const PRESET_STATUSES = [
  { label: "Available", category: "green" },
  { label: "Open", category: "green" },
  { label: "Active", category: "green" },
  { label: "Limited", category: "amber" },
  { label: "Busy", category: "amber" },
  { label: "Closed", category: "red" },
  { label: "Alert", category: "red" },
];

const getFacilityIcon = (id: string) => {
  const clean = id.toLowerCase();
  if (clean.includes("health") || clean.includes("medic")) return Stethoscope;
  if (clean.includes("lib")) return BookOpen;
  if (clean.includes("mess") || clean.includes("food") || clean.includes("canteen")) return Utensils;
  if (clean.includes("sec") || clean.includes("guard")) return ShieldAlert;
  return Building;
};

const getBadgeStyle = (status: string) => {
  const s = status.toLowerCase();
  if (s.includes("open") || s.includes("available") || s.includes("active")) {
    return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25";
  }
  if (s.includes("limited") || s.includes("busy")) {
    return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25";
  }
  return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25";
};

export default function WebmasterCampusStatusPage() {
  const [items, setItems] = useState<StatusCard[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewIdx, setPreviewIdx] = useState(0);

  // New facility modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFacility, setNewFacility] = useState({
    name: "",
    detail: "",
    status: "Active",
    route: "/campus",
  });

  const fetchStatusData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/status", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success || !Array.isArray(data.data)) {
        throw new Error(data.message || "Failed to load live facility status.");
      }

      if (data.success && Array.isArray(data.data)) {
        const formatted = data.data.map((d: any) => ({
          id: d.facilityId || d.id,
          facilityName: d.facilityName || d.facility || "Campus Facility",
          currentDetail: d.currentDetail || "",
          status: d.status || "Active",
          route: d.route || "/",
        }));
        setItems(formatted);
        if (formatted.length > 0 && !selectedId) {
          setSelectedId(formatted[0].id);
        }
      }
    } catch {
      setErrorMsg("Failed to load live facility status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatusData();
  }, []);

  // Cycle preview ticker items automatically
  useEffect(() => {
    if (items.length <= 1) return;
    const timer = setInterval(() => {
      setPreviewIdx((prev) => (prev + 1) % items.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [items.length]);

  const selectedItem = items.find((i) => i.id === selectedId) || items[0];
  const selectedIndex = items.findIndex((i) => i.id === selectedId);

  const updateSelected = (field: keyof StatusCard, value: string) => {
    if (selectedIndex === -1) return;
    const next = [...items];
    next[selectedIndex] = { ...next[selectedIndex], [field]: value };
    setItems(next);
  };

  const handleAddNewStrip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFacility.name.trim()) return;
    if (!normalizeCampusDestination(newFacility.route)) {
      setErrorMsg("Enter an internal destination route beginning with /, such as /campus/sports.");
      return;
    }

    const generatedId = newFacility.name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .slice(0, 20);

    const created: StatusCard = {
      id: `${generatedId}-${Date.now().toString().slice(-4)}`,
      facilityName: newFacility.name.trim(),
      currentDetail: newFacility.detail.trim() || "Operational as scheduled",
      status: newFacility.status,
      route: newFacility.route.trim() || "/",
    };

    setItems((prev) => [...prev, created]);
    setSelectedId(created.id);
    setShowAddModal(false);
    setNewFacility({ name: "", detail: "", status: "Active", route: "/campus" });
    setSuccessMsg(`Added "${created.facilityName}". Click Publish Updates to save.`);
  };

  const handleRemove = (idToRemove: string) => {
    if (items.length <= 1) {
      setErrorMsg("You must keep at least one active status strip for the ticker.");
      return;
    }
    const filtered = items.filter((i) => i.id !== idToRemove);
    setItems(filtered);
    if (selectedId === idToRemove) {
      setSelectedId(filtered[0]?.id || null);
    }
    setSuccessMsg("Strip removed. Click Publish Updates to save.");
  };

  const handlePublish = async () => {
    const invalidRoute = items.find((item) => !normalizeCampusDestination(item.route));
    if (invalidRoute) {
      setErrorMsg(
        `Enter a valid internal destination route beginning with / for "${invalidRoute.facilityName}".`
      );
      return;
    }

    setSaving(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/staff/webmaster/campus-status", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update campus status");
      }

      setSuccessMsg("Live Campus Status Strip published successfully!");
      await fetchStatusData();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-xs text-muted-foreground flex flex-col items-center justify-center gap-2">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <span>Loading Campus Status Command Console...</span>
      </div>
    );
  }

  const activePreviewItem = items[previewIdx] || items[0];
  const PreviewIcon = activePreviewItem ? getFacilityIcon(activePreviewItem.id) : Radio;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* ── 1. Top Command Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-primary">
            <Radio className="h-3.5 w-3.5" />
            <span>Public Campus Ticker Operations</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
            Live Status Strip Manager
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground">
            Configure real-time operational availability items shown across public college pages.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap w-full sm:w-auto">
          <button
            type="button"
            onClick={fetchStatusData}
            title="Reload from database"
            className="h-11 w-11 sm:h-10 sm:w-10 flex items-center justify-center rounded-xl border border-border bg-card hover:bg-muted text-muted-foreground hover:text-foreground transition shrink-0 cursor-pointer shadow-xs"
          >
            <RefreshCw className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 h-11 sm:h-10 rounded-xl border border-border bg-muted/40 hover:bg-muted text-foreground text-xs font-bold transition flex-1 sm:flex-initial cursor-pointer shadow-xs"
          >
            <Plus className="h-3.5 w-3.5 text-primary" />
            <span>Add Strip</span>
          </button>

          <button
            type="button"
            onClick={handlePublish}
            disabled={saving}
            className="inline-flex items-center justify-center gap-2 px-5 h-11 sm:h-10 rounded-xl bg-primary text-primary-foreground font-bold text-xs shadow-xs hover:opacity-90 transition disabled:opacity-50 w-full sm:w-auto cursor-pointer"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Publish Updates</span>
          </button>
        </div>
      </div>

      {/* ── 2. Real-Time Status Banners ── */}
      {successMsg && (
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg(null)} className="p-1 hover:opacity-75">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-medium">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="p-1 hover:opacity-75">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* ── 3. Exact-Match Public Ticker Preview Component ── */}
      <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
        <div className="bg-muted/40 px-4 py-2 border-b border-border flex items-center justify-between text-[11px] font-mono font-bold uppercase text-muted-foreground">
          <span>Live Public Component Preview</span>
          <span className="text-emerald-600 dark:text-emerald-400">Auto-Rotating ({items.length} items)</span>
        </div>

        {/* This mimics CampusStatusStrip.tsx exactly */}
        <div className="px-4 py-3 bg-background/95 backdrop-blur-md flex items-center justify-between gap-3 select-none">
          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-1 border border-emerald-500/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Live Ops
              </span>
            </div>
          </div>

          <div className="flex-1 flex items-center justify-between min-w-0 px-2">
            {activePreviewItem && (
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border bg-primary/10 border-primary/20 text-primary">
                  <PreviewIcon className="h-3.5 w-3.5" />
                </div>
                <div className="flex items-center gap-2 min-w-0 text-xs">
                  <span className="font-bold text-foreground truncate">
                    {activePreviewItem.facilityName}
                  </span>
                  <span className="text-muted-foreground/40 hidden sm:inline">•</span>
                  <span className="text-muted-foreground truncate hidden sm:inline">
                    {activePreviewItem.currentDetail}
                  </span>
                </div>
              </div>
            )}

            {activePreviewItem && (
              <span
                className={`rounded-md px-2 py-0.5 text-[9px] font-bold tracking-tight border uppercase shrink-0 ${getBadgeStyle(
                  activePreviewItem.status
                )}`}
              >
                {activePreviewItem.status}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-muted-foreground text-[10px] font-mono shrink-0 pl-2 border-l border-border">
            <span>{previewIdx + 1} / {items.length}</span>
          </div>
        </div>
      </div>

      {/* ── 4. Main Two-Column Layout ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Compact Strip Selection List */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-muted-foreground">
              Active Status Strips ({items.length})
            </span>
            <span className="text-[11px] text-muted-foreground">Click item to configure</span>
          </div>

          <div className="space-y-2">
            {items.map((item, idx) => {
              const Icon = getFacilityIcon(item.id);
              const isSelected = item.id === selectedId;

              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedId(item.id)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 group ${
                    isSelected
                      ? "border-primary bg-card ring-1 ring-primary shadow-xs"
                      : "border-border bg-card hover:border-foreground/20"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-muted text-muted-foreground border-border group-hover:text-foreground"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </div>

                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-foreground truncate">
                          {item.facilityName}
                        </span>
                        <span
                          className={`text-[9px] font-mono font-bold uppercase px-1.5 py-0.2 rounded border ${getBadgeStyle(
                            item.status
                          )}`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground truncate">
                        {item.currentDetail}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemove(item.id);
                      }}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition cursor-pointer"
                      title={`Remove ${item.facilityName}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <ChevronRight
                      className={`h-4 w-4 transition-transform ${
                        isSelected ? "text-primary translate-x-0.5" : "text-muted-foreground/40"
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowAddModal(true)}
            className="w-full py-3 rounded-2xl border border-dashed border-border hover:border-primary/40 bg-card hover:bg-muted/30 text-muted-foreground hover:text-primary transition flex items-center justify-center gap-2 text-xs font-bold cursor-pointer shadow-xs"
          >
            <Plus className="h-4 w-4" />
            <span>Add New Campus Status Strip</span>
          </button>
        </div>

        {/* Right Column: Active Strip Editor */}
        <div className="lg:col-span-7">
          {selectedItem ? (
            <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono uppercase font-bold text-primary">
                    Configuring Strip #{selectedIndex + 1}
                  </span>
                  <h2 className="text-base font-black text-foreground truncate max-w-md">
                    {selectedItem.facilityName}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemove(selectedItem.id)}
                  className="inline-flex items-center justify-center gap-1.5 px-3 h-10 sm:h-8 rounded-xl border border-destructive/20 text-destructive hover:bg-destructive/10 text-xs font-bold transition shrink-0 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Strip</span>
                </button>
              </div>

              <div className="space-y-4 text-xs">
                {/* 1. Facility Name */}
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">Facility Title</label>
                  <input
                    type="text"
                    required
                    value={selectedItem.facilityName}
                    onChange={(e) => updateSelected("facilityName", e.target.value)}
                    className="w-full h-11 sm:h-10 px-3 rounded-xl border border-input bg-background font-semibold text-foreground outline-none focus:border-primary text-base sm:text-xs"
                    placeholder="e.g. Central Library & Digital Reading Hall"
                  />
                </div>

                {/* 2. Status Badge Selector */}
                <div className="space-y-2">
                  <label className="font-bold text-foreground block">Operational State Badge</label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {PRESET_STATUSES.map((preset) => {
                      const isChosen =
                        selectedItem.status.toLowerCase() === preset.label.toLowerCase();
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => updateSelected("status", preset.label)}
                          className={`px-3 min-h-10 sm:min-h-8 py-1.5 rounded-xl text-xs font-mono font-bold uppercase transition cursor-pointer border ${
                            isChosen
                              ? preset.category === "green"
                                ? "bg-emerald-500 text-white border-emerald-600 shadow-xs"
                                : preset.category === "amber"
                                ? "bg-amber-500 text-white border-amber-600 shadow-xs"
                                : "bg-rose-500 text-white border-rose-600 shadow-xs"
                              : "bg-muted/40 hover:bg-muted text-muted-foreground border-border"
                          }`}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 3. Live Broadcast Details */}
                <div className="space-y-1.5">
                  <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-1">
                    <label className="font-bold text-foreground">
                      Live Message Detail (Shown on Ticker)
                    </label>
                    <span className="text-[10px] text-muted-foreground font-mono">
                      Keep concise for mobile displays
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    value={selectedItem.currentDetail}
                    onChange={(e) => updateSelected("currentDetail", e.target.value)}
                    className="w-full h-11 sm:h-10 px-3 rounded-xl border border-input bg-background text-foreground outline-none focus:border-primary text-base sm:text-xs"
                    placeholder="e.g. Medical Officer on duty • Emergency Ambulance on standby"
                  />
                </div>

                {/* 4. Click Route */}
                <div className="space-y-1.5">
                  <label className="font-bold text-foreground">Click Destination Route</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      value={selectedItem.route}
                      onChange={(e) => updateSelected("route", e.target.value)}
                      className="w-full h-11 sm:h-10 px-3 rounded-xl border border-input bg-background font-mono text-base sm:text-xs outline-none focus:border-primary min-w-0"
                      placeholder="/resources/health"
                    />
                    <Link
                      href={normalizeCampusDestination(selectedItem.route) || "/"}
                      target="_blank"
                      className="h-11 w-11 sm:h-10 sm:w-10 flex items-center justify-center rounded-xl border border-border hover:bg-muted text-muted-foreground transition shrink-0"
                      title="Test destination link"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Save Prompt */}
              <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                <span className="text-muted-foreground font-medium">
                  Remember to click Publish Updates above to make changes live.
                </span>
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground font-bold text-xs shadow-xs hover:opacity-90 transition disabled:opacity-50 cursor-pointer"
                >
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  <span>Publish</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="h-64 rounded-2xl border border-dashed border-border flex flex-col items-center justify-center gap-2 text-muted-foreground text-xs">
              <Radio className="h-6 w-6 opacity-40" />
              <span>Select a facility strip from the left list to configure details.</span>
            </div>
          )}
        </div>
      </div>

      {/* ── 5. Add Facility Modal ── */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="w-full max-w-md max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xl space-y-5 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
              <div className="flex items-center gap-2 font-bold text-foreground text-sm min-w-0">
                <Plus className="h-4 w-4 text-primary shrink-0" />
                <span className="truncate">Add Campus Facility Strip</span>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                aria-label="Close modal"
                className="h-10 w-10 sm:h-auto sm:w-auto sm:p-1 inline-flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddNewStrip} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-foreground">Facility Name</label>
                <input
                  type="text"
                  required
                  value={newFacility.name}
                  onChange={(e) => setNewFacility({ ...newFacility, name: e.target.value })}
                  placeholder="e.g. Sports Arena & Gymnasium"
                  className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Live Message Detail</label>
                <input
                  type="text"
                  required
                  value={newFacility.detail}
                  onChange={(e) => setNewFacility({ ...newFacility, detail: e.target.value })}
                  placeholder="e.g. Badminton Courts Open (6 AM - 8 PM)"
                  className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background text-base sm:text-xs outline-none focus:border-primary"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Status Badge</label>
                <select
                  value={newFacility.status}
                  onChange={(e) => setNewFacility({ ...newFacility, status: e.target.value })}
                  className="w-full h-11 sm:h-9 px-2 rounded-xl border border-input bg-background font-mono outline-none focus:border-primary text-base sm:text-xs"
                >
                  {PRESET_STATUSES.map((p) => (
                    <option key={p.label} value={p.label}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-foreground">Target Route</label>
                <input
                  type="text"
                  required
                  value={newFacility.route}
                  onChange={(e) => setNewFacility({ ...newFacility, route: e.target.value })}
                  placeholder="/campus/sports"
                  className="w-full h-11 sm:h-9 px-3 rounded-xl border border-input bg-background font-mono text-base sm:text-xs outline-none focus:border-primary"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 px-4 py-2 rounded-xl border border-border bg-muted/40 hover:bg-muted text-xs font-semibold text-foreground transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-full sm:w-auto min-h-11 sm:min-h-0 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:opacity-90 transition"
                >
                  Create Strip
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
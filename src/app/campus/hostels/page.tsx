"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  Building,
  Wifi,
  Dumbbell,
  Droplets,
  Tv,
  Zap,
  ShieldCheck,
  FileText,
  UserCheck,
  Users,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Loader2,
  Compass,
  CreditCard,
  BedDouble,
  ChevronRight,
} from "lucide-react";

interface HostelProfile {
  code: string;
  name: string;
  gender: "MALE" | "FEMALE";
  capacity: number;
  wardenName: string;
  overview: string;
  amenities: string;
  roomTypes: string;
  feeStructure: string;
  ruleBookUrl: string | null;
  images: string[];
  updatedAt: string;
}

// Standard amenities list to check against backend amenities string
const STANDARD_AMENITIES = [
  { key: "wifi", label: "High-Speed Wi-Fi", icon: Wifi, query: ["wifi", "wi-fi", "internet"] },
  { key: "gym", label: "Fitness Gymnasium", icon: Dumbbell, query: ["gym", "fitness", "workout"] },
  { key: "ro", label: "RO Purified Water", icon: Droplets, query: ["ro", "water", "purified"] },
  { key: "commonRoom", label: "Common TV Lounge", icon: Tv, query: ["common room", "lounge", "tv"] },
  { key: "power", label: "24/7 Power Backup", icon: Zap, query: ["power", "backup", "generator"] },
  { key: "security", label: "Biometric & CCTV Security", icon: ShieldCheck, query: ["security", "cctv", "biometric", "guard"] },
];

export default function HostelsDetailPage() {
  const [hostels, setHostels] = useState<HostelProfile[]>([]);
  const [selectedCode, setSelectedCode] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch("/api/campus/hostels");
        const json = await res.json();
        if (json.success && json.hostels?.length > 0) {
          setHostels(json.hostels);
          setSelectedCode(json.hostels[0].code);
        }
      } catch (err) {
        console.error("Failed to load hostel data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const boysHostels = useMemo(() => hostels.filter((h) => h.gender === "MALE"), [hostels]);
  const girlsHostels = useMemo(() => hostels.filter((h) => h.gender === "FEMALE"), [hostels]);

  const activeHostel = useMemo(
    () => hostels.find((h) => h.code === selectedCode) || hostels[0],
    [hostels, selectedCode]
  );

  // Helper to test if an amenity exists in backend's amenities comma-separated string
  const checkAmenityAvailability = (amenitiesString: string, queries: string[]) => {
    if (!amenitiesString) return false;
    const lower = amenitiesString.toLowerCase();
    return queries.some((q) => lower.includes(q));
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
        <span className="text-sm font-medium">Loading residential blocks...</span>
      </div>
    );
  }

  if (!activeHostel) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <Building className="h-12 w-12 text-muted-foreground mx-auto" />
        <h2 className="text-lg font-bold">No Hostel Facilities Configured</h2>
        <p className="text-xs text-muted-foreground">
          Residential hostel blocks have not been registered yet in the Webmaster CMS.
        </p>
        <Link
          href="/campus"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Return to Campus Hub
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* Header Bar */}
      <header className="border-b border-border bg-gradient-to-b from-muted/40 via-background to-background pt-6 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
          <nav aria-label="Breadcrumbs">
            <ol className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <li>
                <Link
                  href="/campus"
                  className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Campus Hub</span>
                </Link>
              </li>
              <li>•</li>
              <li className="font-semibold text-foreground">Hostel Living &amp; Residences</li>
            </ol>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-primary font-bold text-xs mb-1">
                <Compass className="h-3.5 w-3.5" />
                <span>On-Campus Student Housing</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Hostel Facilities Directory
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 max-w-2xl">
                Explore residential wings, amenities availability, room formats, and fee schedules.
              </p>
            </div>

            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-xs">
              <Building className="h-4 w-4 text-primary shrink-0" />
              <span>{hostels.length} Active Residential Blocks</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Layout: Sidebar + Detail Panel */}
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ── Left Sidebar: Boys & Girls Blocks List ── */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-4">
              <h2 className="text-xs font-extrabold tracking-wider uppercase text-muted-foreground">
                Residential Blocks
              </h2>

              {/* Boys Hostels Section */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-blue-600 dark:text-blue-400 block px-1">
                  Boys Wings ({boysHostels.length})
                </span>
                {boysHostels.map((h) => {
                  const isSelected = h.code === activeHostel.code;
                  return (
                    <button
                      key={h.code}
                      onClick={() => setSelectedCode(h.code)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-primary/10 border-primary text-foreground font-bold shadow-xs"
                          : "bg-background border-border/70 hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black">{h.code}</span>
                          <span className="text-xs truncate">{h.name}</span>
                        </div>
                        <span className="text-[10px] text-muted-foreground font-medium block mt-0.5">
                          Capacity: {h.capacity} Students
                        </span>
                      </div>
                      <ChevronRight className={`h-4 w-4 shrink-0 transition-transform ${isSelected ? "text-primary translate-x-0.5" : "text-muted-foreground/60"}`} />
                    </button>
                  );
                })}
              </div>

              {/* Girls Hostels Section */}
              <div className="space-y-1.5 pt-2 border-t border-border/70">
                <span className="text-[11px] font-bold text-rose-600 dark:text-rose-400 block px-1">
                  Girls Wings ({girlsHostels.length})
                </span>
                {girlsHostels.map((h) => {
                  const isSelected = h.code === activeHostel.code;
                  return (
                    <button
                      key={h.code}
                      onClick={() => setSelectedCode(h.code)}
                      className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-primary/10 border-primary text-foreground font-bold shadow-xs"
                          : "bg-background border-border/70 hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black">{h.code}</span>
                          <span className="text-xs truncate">{h.name}</span>
                        </div>
                        <span className="text-[10px] text-muted-foreground font-medium block mt-0.5">
                          Capacity: {h.capacity} Students
                        </span>
                      </div>
                      <ChevronRight className={`h-4 w-4 shrink-0 transition-transform ${isSelected ? "text-primary translate-x-0.5" : "text-muted-foreground/60"}`} />
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* ── Right Panel: Selected Hostel Detailed View ── */}
          <section className="lg:col-span-8 space-y-6">
            {/* Header Card */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/80 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-primary/10 border border-primary/20 font-mono font-extrabold text-primary text-xs">
                      {activeHostel.code}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        activeHostel.gender === "MALE"
                          ? "bg-blue-500/10 text-blue-600 border-blue-500/20"
                          : "bg-rose-500/10 text-rose-600 border-rose-500/20"
                      }`}
                    >
                      {activeHostel.gender === "MALE" ? "Boys Residence" : "Girls Residence"}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black text-foreground">
                    {activeHostel.name}
                  </h2>
                </div>

                {activeHostel.ruleBookUrl && (
                  <a
                    href={activeHostel.ruleBookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3.5 py-2 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs font-bold hover:bg-destructive/20 transition cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Hostel Rulebook (PDF)</span>
                  </a>
                )}
              </div>

              {/* Overview */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Living Block Overview
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {activeHostel.overview}
                </p>
              </div>

              {/* Stats Highlights Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <Users className="h-3 w-3 text-primary" /> Total Capacity
                  </span>
                  <span className="text-sm font-extrabold text-foreground mt-1 block">
                    {activeHostel.capacity} Residents
                  </span>
                </div>

                <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <BedDouble className="h-3 w-3 text-emerald-500" /> Room Layouts
                  </span>
                  <span className="text-xs font-bold text-foreground mt-1 block truncate" title={activeHostel.roomTypes}>
                    {activeHostel.roomTypes}
                  </span>
                </div>

                <div className="rounded-xl border border-border/80 bg-muted/20 p-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <CreditCard className="h-3 w-3 text-amber-500" /> Fee Schedule
                  </span>
                  <span className="text-xs font-bold text-foreground mt-1 block truncate" title={activeHostel.feeStructure}>
                    {activeHostel.feeStructure}
                  </span>
                </div>
              </div>
            </div>

            {/* ── Amenities Checklist (Available / Unavailable) ── */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-border/80 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <Building className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-foreground">
                      Facilities &amp; Amenities Checklist
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      Live status of resources in {activeHostel.code}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {STANDARD_AMENITIES.map((item) => {
                  const Icon = item.icon;
                  const isAvailable = checkAmenityAvailability(activeHostel.amenities, item.query);

                  return (
                    <div
                      key={item.key}
                      className={`flex items-center justify-between p-3 rounded-xl border transition-colors ${
                        isAvailable
                          ? "bg-muted/20 border-border/80"
                          : "bg-muted/5 border-border/40 opacity-70"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`p-2 rounded-lg shrink-0 ${
                            isAvailable
                              ? "bg-primary/10 text-primary"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="text-xs font-semibold text-foreground truncate">
                          {item.label}
                        </span>
                      </div>

                      {isAvailable ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-[10px] font-bold shrink-0">
                          <CheckCircle2 className="h-3 w-3" /> Available
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted text-muted-foreground border border-border text-[10px] font-medium shrink-0">
                          <XCircle className="h-3 w-3" /> Not Available
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Raw amenities notes from database */}
              {activeHostel.amenities && (
                <div className="p-3 rounded-xl bg-muted/30 border border-border/60 text-xs text-muted-foreground">
                  <span className="font-bold text-foreground">Listed Features: </span>
                  {activeHostel.amenities}
                </div>
              )}
            </div>

            {/* Warden Incharge Contact Card */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Chief Resident Warden
                  </span>
                  <h4 className="text-sm font-bold text-foreground truncate capitalize">
                    {activeHostel.wardenName}
                  </h4>
                  <p className="text-[11px] text-muted-foreground">
                    Supervising {activeHostel.name}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] text-muted-foreground block">
                  Last verified: {new Date(activeHostel.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
"use client";

import React, { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import BackToHome from "@/components/navigation/BackToHome";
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
  Loader2,
  Compass,
  CreditCard,
  BedDouble,
  ChevronRight,
  Phone,
  Mail,
} from "lucide-react";

interface HostelProfile {
  code: string;
  name: string;
  gender: "MALE" | "FEMALE";
  capacity: number;
  wardenName: string;
  wardenPhone?: string;
  wardenEmail?: string;
  overview: string;
  amenities: string;
  roomTypes: string;
  feeStructure: string;
  ruleBookUrl: string | null;
  images: string[];
  updatedAt: string;
}

const STANDARD_AMENITIES = [
  { key: "wifi", label: "High-Speed Wi-Fi", icon: Wifi, query: ["wifi", "wi-fi", "internet"] },
  { key: "gym", label: "Fitness Gymnasium", icon: Dumbbell, query: ["gym", "fitness", "workout"] },
  { key: "ro", label: "RO Purified Water", icon: Droplets, query: ["ro", "water", "purified"] },
  { key: "commonRoom", label: "Common TV Lounge", icon: Tv, query: ["common room", "lounge", "tv"] },
  { key: "power", label: "24/7 Power Backup", icon: Zap, query: ["power", "backup", "generator"] },
  { key: "security", label: "Biometric & CCTV Security", icon: ShieldCheck, query: ["security", "cctv", "biometric", "guard"] },
];

const DEFAULT_HOSTELS_DATA: HostelProfile[] = [
  {
    code: "BH-1",
    name: "Aryabhata Boys Hostel",
    gender: "MALE",
    capacity: 240,
    wardenName: "Prof. Vikash Kumar",
    wardenPhone: "+91 95708 72406",
    wardenEmail: "warden.bh1@geckishanganj.ac.in",
    overview:
      "A modern, well-ventilated 4-storey residential block primarily housing 1st and 2nd year undergraduate engineers. Equipped with continuous generator power backup, study reading rooms, and biometric entry security.",
    amenities: "High-speed Wi-Fi, 24/7 Power Backup, RO Purified Water, Common TV Lounge, CCTV Security",
    roomTypes: "Triple Occupancy & Double Occupancy",
    feeStructure: "₹56,000 / Year (Includes Boarding & Mess Charges)",
    ruleBookUrl: "/documents/Hostel_Rules_GECK.pdf",
    images: ["/campus/hero.jpg"],
    updatedAt: new Date().toISOString(),
  },
  {
    code: "BH-2",
    name: "Chanakya Boys Hostel",
    gender: "MALE",
    capacity: 220,
    wardenName: "Prof. Abishek Kumar Ravi",
    wardenPhone: "+91 95708 72406",
    wardenEmail: "warden.bh2@geckishanganj.ac.in",
    overview:
      "Designated for pre-final and final year B.Tech students. Features a dedicated high-speed computer network room, quiet study corners, and direct access to athletic and football grounds.",
    amenities: "High-speed Wi-Fi, Fitness Gymnasium, RO Purified Water, 24/7 Power Backup, CCTV Security",
    roomTypes: "Double & Single Occupancy",
    feeStructure: "₹56,000 / Year (Includes Boarding & Mess Charges)",
    ruleBookUrl: "/documents/Hostel_Rules_GECK.pdf",
    images: ["/campus/hero.jpg"],
    updatedAt: new Date().toISOString(),
  },
  {
    code: "GH-1",
    name: "Gargi Girls Hostel",
    gender: "FEMALE",
    capacity: 180,
    wardenName: "Dr. Ananya Roy",
    wardenPhone: "+91 95708 72406",
    wardenEmail: "warden.gh1@geckishanganj.ac.in",
    overview:
      "Dedicated, highly secure on-campus accommodation for female engineering students with 24-hour female security guards, biometric turnstiles, indoor games room, and automated laundry services.",
    amenities: "High-speed Wi-Fi, Fitness Gymnasium, RO Purified Water, Common TV Lounge, 24/7 Power Backup, Biometric & CCTV Security",
    roomTypes: "Double & Triple Occupancy",
    feeStructure: "₹56,000 / Year (Includes Boarding & Mess Charges)",
    ruleBookUrl: "/documents/Hostel_Rules_GECK.pdf",
    images: ["/campus/hero.jpg"],
    updatedAt: new Date().toISOString(),
  },
];

export default function HostelsDetailPage() {
  const [hostels, setHostels] = useState<HostelProfile[]>(DEFAULT_HOSTELS_DATA);
  const [selectedCode, setSelectedCode] = useState<string>("BH-1");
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
        console.error("Failed to load hostel data, using default:", err);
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

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* Header Bar */}
      <header className="border-b border-border bg-gradient-to-b from-muted/50 via-background to-background pt-6 pb-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-3">
          <BackToHome fallbackHref="/campus" currentPage="Hostel Living & Residences" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-primary font-bold text-xs mb-1">
                <Compass className="h-3.5 w-3.5" />
                <span>On-Campus Student Housing</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-serif">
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
          {/* Left Sidebar: Boys & Girls Blocks List */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-4">
              <h2 className="text-xs font-bold tracking-wider uppercase text-muted-foreground">
                Residential Blocks
              </h2>

              {/* Boys Hostels */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-primary block px-1">
                  Boys Wings ({boysHostels.length})
                </span>
                {boysHostels.map((h) => {
                  const isSelected = h.code === activeHostel.code;
                  return (
                    <button
                      key={h.code}
                      onClick={() => setSelectedCode(h.code)}
                      className={`w-full min-h-11 flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-primary text-primary-foreground border-primary font-bold shadow-xs"
                          : "bg-background border-border/80 hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold">{h.code}</span>
                          <span className="text-xs truncate">{h.name}</span>
                        </div>
                        <span className={`text-[10px] block mt-0.5 ${isSelected ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                          Capacity: {h.capacity} Residents
                        </span>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          isSelected ? "text-primary-foreground translate-x-0.5" : "text-muted-foreground/60"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Girls Hostels */}
              <div className="space-y-1.5 pt-2 border-t border-border/80">
                <span className="text-[11px] font-bold text-primary block px-1">
                  Girls Wings ({girlsHostels.length})
                </span>
                {girlsHostels.map((h) => {
                  const isSelected = h.code === activeHostel.code;
                  return (
                    <button
                      key={h.code}
                      onClick={() => setSelectedCode(h.code)}
                      className={`w-full min-h-11 flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-primary text-primary-foreground border-primary font-bold shadow-xs"
                          : "bg-background border-border/80 hover:bg-muted/50 text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <div className="min-w-0 pr-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold">{h.code}</span>
                          <span className="text-xs truncate">{h.name}</span>
                        </div>
                        <span className={`text-[10px] block mt-0.5 ${isSelected ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                          Capacity: {h.capacity} Residents
                        </span>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          isSelected ? "text-primary-foreground translate-x-0.5" : "text-muted-foreground/60"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right Panel: Selected Hostel Detailed View */}
          <section className="lg:col-span-8 space-y-6 min-w-0">
            <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/80 pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-primary/10 border border-primary/20 font-mono font-bold text-primary text-xs">
                      {activeHostel.code}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold border border-primary/20 bg-accent text-primary">
                      {activeHostel.gender === "MALE" ? "Boys Resident Wing" : "Girls Resident Wing"}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-foreground font-serif">
                    {activeHostel.name}
                  </h2>
                </div>

                {activeHostel.ruleBookUrl && (
                  <a
                    href={activeHostel.ruleBookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 self-start sm:self-auto px-3.5 py-2 rounded-xl bg-accent border border-primary/30 text-primary text-xs font-bold hover:opacity-90 transition cursor-pointer"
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
                <div className="rounded-xl border border-border bg-muted/20 p-3">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <Users className="h-3.5 w-3.5 text-primary" /> Total Capacity
                  </span>
                  <span className="text-sm font-bold text-foreground mt-1 block">
                    {activeHostel.capacity} Residents
                  </span>
                </div>

                <div className="rounded-xl border border-border bg-muted/20 p-3 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <BedDouble className="h-3.5 w-3.5 text-primary" /> Room Layouts
                  </span>
                  <span className="text-xs font-bold text-foreground mt-1 block break-words" title={activeHostel.roomTypes}>
                    {activeHostel.roomTypes}
                  </span>
                </div>

                <div className="rounded-xl border border-border bg-muted/20 p-3 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                    <CreditCard className="h-3.5 w-3.5 text-primary" /> Fee Schedule
                  </span>
                  <span className="text-xs font-bold text-foreground mt-1 block break-words" title={activeHostel.feeStructure}>
                    {activeHostel.feeStructure}
                  </span>
                </div>
              </div>
            </div>

            {/* Amenities Checklist */}
            <div className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-border/80 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <Building className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-foreground font-serif">
                      Facilities &amp; Amenities Checklist
                    </h3>
                    <p className="text-[11px] text-muted-foreground">
                      Live status of resources inside {activeHostel.code}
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
                          ? "bg-card border-border/80"
                          : "bg-muted/10 border-border/40 opacity-60"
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
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-accent text-primary border border-primary/20 text-[10px] font-bold shrink-0">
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

              {activeHostel.amenities && (
                <div className="p-3 rounded-xl bg-muted/30 border border-border/60 text-xs text-muted-foreground">
                  <span className="font-bold text-foreground">Listed Facilities: </span>
                  {activeHostel.amenities}
                </div>
              )}
            </div>

            {/* Warden In-Charge Contact Card */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Chief Resident Warden
                  </span>
                  <h4 className="text-sm font-bold text-foreground truncate">
                    {activeHostel.wardenName}
                  </h4>
                  <p className="text-[11px] text-primary truncate font-medium">
                    Supervising {activeHostel.name}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {activeHostel.wardenEmail && (
                  <a
                    href={`mailto:${activeHostel.wardenEmail}`}
                    aria-label="Email Warden"
                    className="flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-border bg-background hover:bg-muted text-foreground transition-colors cursor-pointer"
                    title={activeHostel.wardenEmail}
                  >
                    <Mail className="h-4 w-4 text-primary" />
                  </a>
                )}
                {activeHostel.wardenPhone && (
                  <a
                    href={`tel:${activeHostel.wardenPhone}`}
                    aria-label="Call Warden"
                    className="flex h-11 w-11 sm:h-10 sm:w-10 items-center justify-center rounded-xl border border-border bg-background hover:bg-muted text-foreground transition-colors cursor-pointer"
                    title={activeHostel.wardenPhone}
                  >
                    <Phone className="h-4 w-4 text-primary" />
                  </a>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
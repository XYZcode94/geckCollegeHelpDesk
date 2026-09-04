"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  Send,
  Loader2,
  Lock,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  User,
  LogIn,
  HelpCircle,
} from "lucide-react";

interface RoutingPreview {
  routingTag: string;
  assignedStaffName: string;
  designation: string;
  officialEmail: string;
}

interface GrievanceCardProps {
  contextTitle?: string;
  categoryDefault?: string;
  recipientEmail?: string;
}

export default function GrievanceCard({
  contextTitle,
  categoryDefault = "FACILITY",
}: GrievanceCardProps) {
  const pathname = usePathname();

  const [authChecking, setAuthChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [profile, setProfile] = useState<{
    fullName: string;
    rollNo: string;
    gender: string | null;
    department: string;
    residenceType: string;
    hostelName: string | null;
  } | null>(null);

  const [category, setCategory] = useState(categoryDefault);
  const [subcategory, setSubcategory] = useState("");
  const [clubName, setClubName] = useState("Eyntra");
  const [urgency, setUrgency] = useState("Medium");
  const [description, setDescription] = useState("");

  const [routing, setRouting] = useState<RoutingPreview | null>(null);
  const [routingLoading, setRoutingLoading] = useState(false);

  useEffect(() => {
    if (categoryDefault) {
      setCategory(categoryDefault.toUpperCase());
    }
  }, [categoryDefault]);

  useEffect(() => {
    async function loadProfile() {
      setAuthChecking(true);
      try {
        const res = await fetch("/api/student/profile");
        const data = await res.json();
        if (res.ok && data.success && data.student) {
          setProfile(data.student);
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch {
        setIsAuthenticated(false);
      } finally {
        setAuthChecking(false);
      }
    }
    loadProfile();
  }, []);

  const updateRouting = useCallback(async () => {
    if (!category) return;
    setRoutingLoading(true);
    try {
      const q = new URLSearchParams({ category });
      if (category === "CLUBS") q.append("clubName", clubName);
      if (subcategory) q.append("subcategory", subcategory);

      const res = await fetch(`/api/grievance/resolve-routing?${q.toString()}`);
      const data = await res.json();
      if (data.success && data.routing) {
        setRouting(data.routing);
      }
    } catch {
      // Fail silently for preview
    } finally {
      setRoutingLoading(false);
    }
  }, [category, clubName, subcategory]);

  useEffect(() => {
    if (profile && isAuthenticated) {
      updateRouting();
    }
  }, [profile, isAuthenticated, updateRouting]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) return;

    setLoading(true);
    setError(null);

    if (description.trim().length < 10) {
      setError("Please describe the issue with at least 10 characters.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/student/grievances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          subcategory: subcategory.trim() || undefined,
          clubName: category === "CLUBS" ? clubName : undefined,
          urgency,
          description: description.trim(),
          context: `${contextTitle || profile?.department || "General"} | ${
            profile?.residenceType === "HOSTELLER"
              ? profile?.hostelName || "Hostel"
              : "Day Scholar"
          }`,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to submit grievance.");
      }

      const ticketNo = data.ticket?.ticketNumber || data.ticketNumber;
      setSuccess(`Ticket submitted! ID: ${ticketNo}`);
      setDescription("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Submission failed.");
    } finally {
      setLoading(false);
    }
  };

  const loginRedirectUrl = `/student/login?from=${encodeURIComponent(
    pathname || "/student/grievances/new"
  )}`;

  const isLocked = !authChecking && !isAuthenticated;

  return (
    <div className="relative w-full rounded-2xl border border-border bg-card p-5 shadow-sm text-foreground transition-colors duration-200 overflow-hidden">
      {/* ── Glassmorphism Translucent Blur Overlay ── */}
      {isLocked && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/55 backdrop-blur-md p-4 transition-all duration-300">
          <div className="w-full max-w-sm rounded-2xl border border-border/80 bg-card/95 p-6 shadow-2xl backdrop-blur-xl text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
            {/* Lock Badge */}
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary ring-4 ring-primary/5">
              <Lock className="h-5 w-5" />
            </div>

            {/* Content */}
            <div className="space-y-1">
              <h4 className="text-sm font-bold tracking-tight text-card-foreground">
                Institutional Access Only
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                You must be logged in as an enrolled student to file tickets and trigger automatic departmental dispatch.
              </p>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <Link
                href={loginRedirectUrl}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90 active:scale-[0.98] transition-all"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Student Login</span>
              </Link>

              <Link
                href="/contact"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted active:scale-[0.98] transition-all"
              >
                <HelpCircle className="h-3.5 w-3.5 text-muted-foreground" />
                <span>General Inquiry</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ── Header ── */}
      <div className="flex items-center justify-between pb-3 border-b border-border">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-destructive/10 text-destructive shrink-0">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-card-foreground leading-tight">
              Submit Grievance
            </h3>
            <span className="text-[10px] text-muted-foreground block">
              Automated institutional routing
            </span>
          </div>
        </div>

        <Link
          href="/student/grievances/track"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline transition-colors shrink-0"
        >
          <span>Track</span>
          <ExternalLink className="h-3 w-3" />
        </Link>
      </div>

      {contextTitle && (
        <p className="text-[11px] text-muted-foreground pt-2.5 truncate">
          Context: <strong className="text-foreground">{contextTitle}</strong>
        </p>
      )}

      {/* ── Alerts ── */}
      {success && (
        <div className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-2.5 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {error && (
        <div className="mt-3 rounded-xl border border-destructive/20 bg-destructive/10 p-2.5 text-xs text-destructive flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* ── Form Body (Blurs gently under the lock layer for high visual peek) ── */}
      <form
        onSubmit={handleSubmit}
        className={`mt-3.5 space-y-3 transition-all duration-300 ${
          isLocked
            ? "blur-[2px] opacity-75 select-none pointer-events-none"
            : "blur-none opacity-100"
        }`}
        aria-hidden={isLocked}
        tabIndex={isLocked ? -1 : undefined}
      >
        {/* Verified Submitter Strip */}
        <div className="rounded-xl border border-border/80 bg-muted/30 p-2.5 text-xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <User className="h-3 w-3 text-primary" /> Submitting As
            </span>
            <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 text-[9px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              Verified
            </span>
          </div>

          <div className="font-semibold text-foreground text-xs truncate">
            {profile?.fullName || "Student Account"}{" "}
            <span className="font-mono text-muted-foreground text-[10px] font-normal">
              ({profile?.rollNo || "23CSE..."})
            </span>
          </div>

          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground pt-0.5 border-t border-border/50">
            <span className="truncate">{profile?.department || "Computer Science"}</span>
            <span>•</span>
            <span className="truncate">
              {profile?.residenceType === "HOSTELLER"
                ? profile.hostelName || "Campus Hostel"
                : "Day Scholar"}
            </span>
          </div>
        </div>

        {/* Category & Urgency */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Category</label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setSubcategory("");
              }}
              disabled={isLocked}
              className="w-full rounded-xl border border-border bg-background px-2.5 py-2 text-xs text-foreground focus:border-primary focus:outline-none transition-colors cursor-pointer"
            >
              <option value="FACILITY">Facility</option>
              <option value="MESS">Mess / Food</option>
              <option value="CLUBS">Clubs</option>
              <option value="ACADEMIC">Academic</option>
              <option value="HOSTEL">Hostel</option>
              <option value="ADMINISTRATIVE">Admin</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-muted-foreground">Urgency</label>
            <select
              value={urgency}
              onChange={(e) => setUrgency(e.target.value)}
              disabled={isLocked}
              className="w-full rounded-xl border border-border bg-background px-2.5 py-2 text-xs text-foreground focus:border-primary focus:outline-none transition-colors cursor-pointer"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </div>
        </div>

        {/* Dynamic Club or Subcategory */}
        {category === "CLUBS" ? (
          <div className="space-y-1 text-xs">
            <label className="text-[11px] font-semibold text-muted-foreground">Club Target</label>
            <select
              value={clubName}
              onChange={(e) => setClubName(e.target.value)}
              disabled={isLocked}
              className="w-full rounded-xl border border-border bg-background px-2.5 py-2 text-xs text-foreground focus:border-primary focus:outline-none transition-colors cursor-pointer"
            >
              <option value="Eyntra">Eyntra (Robotics)</option>
              <option value="Codex">Codex (Dev Society)</option>
            </select>
          </div>
        ) : (
          <div className="space-y-1 text-xs">
            <label className="text-[11px] font-semibold text-muted-foreground">Specific Area</label>
            <input
              type="text"
              placeholder="e.g. Lab, Washroom, Timetable"
              value={subcategory}
              onChange={(e) => setSubcategory(e.target.value)}
              disabled={isLocked}
              className="w-full rounded-xl border border-border bg-background px-2.5 py-1.5 text-xs text-foreground focus:border-primary focus:outline-none transition-colors"
            />
          </div>
        )}

        {/* Details Input */}
        <div className="space-y-1 text-xs">
          <label className="text-[11px] font-semibold text-muted-foreground">Details</label>
          <textarea
            rows={3}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isLocked}
            placeholder="State location, equipment numbers, or observations..."
            className="w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground focus:border-primary focus:outline-none resize-none transition-colors"
          />
        </div>

        {/* Server Routing Preview */}
        <div className="rounded-xl border border-border/70 bg-muted/20 p-2.5 text-xs space-y-1">
          <div className="flex items-center justify-between text-[10px] pb-1 border-b border-border/50">
            <span className="font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
              <Lock className="h-3 w-3 text-primary" /> Authority
            </span>
            <span className="text-primary font-mono font-bold text-[9px]">
              {routing?.routingTag || "RESOLVING ROUTE"}
            </span>
          </div>

          {routingLoading ? (
            <div className="flex items-center gap-1.5 py-1 text-[11px] text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin text-primary" />
              <span>Calculating recipient...</span>
            </div>
          ) : routing ? (
            <div className="pt-0.5 space-y-0.5">
              <div className="font-semibold text-foreground text-xs truncate">
                {routing.assignedStaffName}{" "}
                <span className="font-normal text-muted-foreground text-[10px]">
                  ({routing.designation})
                </span>
              </div>
              <div className="font-mono text-muted-foreground text-[10px] truncate">
                {routing.officialEmail}
              </div>
            </div>
          ) : (
            <div className="pt-0.5 space-y-0.5">
              <div className="font-semibold text-foreground text-xs">Department Authority Incharge</div>
              <div className="font-mono text-muted-foreground text-[10px]">authority@college.edu</div>
            </div>
          )}
        </div>

        {/* Submit */}
        <div className="pt-2 flex items-center justify-between border-t border-border">
          <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Tracked</span>
          </div>

          <button
            type="submit"
            disabled={loading || isLocked}
            className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            <span>Submit Ticket</span>
          </button>
        </div>
      </form>
    </div>
  );
}
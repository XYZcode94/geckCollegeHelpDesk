"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Send,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  Lock,
  User,
  ShieldCheck,
} from "lucide-react";

interface RoutingInfo {
  routingTag: string;
  assignedStaffName: string;
  designation: string;
  officialEmail: string;
}

export default function NewGrievancePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(true);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 1 & 2: Submitting Student Profile Info (Read-Only)
  const [profile, setProfile] = useState<{
    fullName: string;
    rollNo: string;
    gender: string | null;
    department: string;
    residenceType: string;
    hostelName: string | null;
  } | null>(null);

  // 3, 4, 5, 6: Form fields
  const [category, setCategory] = useState("ACADEMIC");
  const [subcategory, setSubcategory] = useState("");
  const [clubName, setClubName] = useState("Eyntra");
  const [urgency, setUrgency] = useState("NORMAL");
  const [description, setDescription] = useState("");

  // 7: Read-Only Routing Preview (Calculated by Backend)
  const [routing, setRouting] = useState<RoutingInfo | null>(null);
  const [routingLoading, setRoutingLoading] = useState(false);

  // Fetch logged-in student details on mount
  useEffect(() => {
    async function loadStudentProfile() {
      try {
        const res = await fetch("/api/student/profile");
        const data = await res.json();
        if (data.success && data.student) {
          setProfile(data.student);
          if (data.student.residenceType === "HOSTELLER") {
            setCategory("HOSTEL");
          }
        } else {
          router.replace("/student/login");
        }
      } catch {
        setError("Unable to retrieve authenticated student session.");
      } finally {
        setProfileLoading(false);
      }
    }
    loadStudentProfile();
  }, [router]);

  // Dynamically update read-only routing preview
  const updateRoutingPreview = useCallback(async () => {
    if (!category) return;
    setRoutingLoading(true);
    try {
      const params = new URLSearchParams({ category });
      if (category === "CLUBS") {
        params.append("clubName", clubName);
      }
      const res = await fetch(`/api/grievances/resolve-routing?${params.toString()}`);
      const data = await res.json();
      if (data.success && data.routing) {
        setRouting(data.routing);
      }
    } catch {
      // Preview failures fail gracefully
    } finally {
      setRoutingLoading(false);
    }
  }, [category, clubName]);

  useEffect(() => {
    if (profile) {
      updateRoutingPreview();
    }
  }, [profile, updateRoutingPreview]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (description.trim().length < 10) {
      setError("Please provide a description of at least 10 characters.");
      setLoading(false);
      return;
    }

    try {
      // Matches your working /api/student/grievances endpoint payload
      const res = await fetch("/api/student/grievances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          subcategory: subcategory.trim() || undefined,
          clubName: category === "CLUBS" ? clubName : undefined,
          urgency,
          description: description.trim(),
          context: `${profile?.department || "General"} | ${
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

      const trackingId = data.ticket?.ticketNumber || data.ticketNumber || "GENERATED";
      setSuccess(`Ticket submitted successfully! Your tracking ID is ${trackingId}`);

      setTimeout(() => {
        router.push("/student/profile");
        router.refresh();
      }, 3000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <Link
          href="/student/profile"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-indigo-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>

        <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          {/* Form Header */}
          <div className="flex items-center gap-3 border-b border-border pb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/10 text-red-500">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">File a Grievance</h1>
              <p className="text-xs text-muted-foreground">
                Submit an issue. The portal automatically determines the designated staff authority.
              </p>
            </div>
          </div>

          {success ? (
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500 mb-3" />
              <h3 className="text-lg font-bold text-emerald-700 dark:text-emerald-400">
                Ticket Received!
              </h3>
              <p className="text-sm text-emerald-600 dark:text-emerald-500 mt-1">{success}</p>
              <p className="text-xs text-muted-foreground mt-4">
                Redirecting you back to your dashboard...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* 1 & 2: Submitting Student & Profile Info (Read-Only) */}
              <div className="rounded-2xl border border-border bg-muted/30 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5 uppercase tracking-wide">
                    <User className="h-3.5 w-3.5 text-indigo-600" /> Submitting As
                  </span>
                  <span className="text-[10px] font-bold text-emerald-600 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <ShieldCheck className="h-3 w-3" /> Verified Student
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-1">
                  <div>
                    <span className="text-[10px] text-muted-foreground block">Name</span>
                    <span className="font-semibold text-foreground truncate block">
                      {profile?.fullName}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground block">Roll / ID</span>
                    <span className="font-mono font-semibold text-foreground">
                      {profile?.rollNo}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground block">Department</span>
                    <span className="font-medium text-foreground truncate block">
                      {profile?.department}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground block">Hostel / Status</span>
                    <span className="font-medium text-foreground truncate block">
                      {profile?.residenceType === "HOSTELLER"
                        ? profile?.hostelName || "Hostel Inmate"
                        : "Day Scholar"}
                    </span>
                  </div>
                </div>
              </div>

              {/* 3 & 4: Category & Subcategory Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block font-bold text-muted-foreground mb-1.5">
                    Complaint Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      setSubcategory("");
                    }}
                    className="w-full rounded-xl border border-border bg-background px-4 py-2.5 focus:border-indigo-600 focus:outline-none cursor-pointer"
                  >
                    <option
                      value="HOSTEL"
                      disabled={profile?.residenceType !== "HOSTELLER"}
                    >
                      Hostel {profile?.residenceType !== "HOSTELLER" ? "(Hostellers Only)" : ""}
                    </option>
                    <option value="MESS">Mess & Dining</option>
                    <option value="CLUBS">Clubs & Societies</option>
                    <option value="ACADEMIC">Academic & Department</option>
                    <option value="FACILITY">Campus Facilities & Estate</option>
                    <option value="ADMINISTRATIVE">Administrative / Other</option>
                  </select>
                </div>

                {category === "CLUBS" ? (
                  <div>
                    <label className="block font-bold text-muted-foreground mb-1.5">
                      Select Club *
                    </label>
                    <select
                      value={clubName}
                      onChange={(e) => setClubName(e.target.value)}
                      className="w-full rounded-xl border border-border bg-background px-4 py-2.5 focus:border-indigo-600 focus:outline-none cursor-pointer"
                    >
                      <option value="Eyntra">Eyntra (Robotics & Tech)</option>
                      <option value="Codex">Codex (Coding Society)</option>
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block font-bold text-muted-foreground mb-1.5">
                      Subcategory / Specific Issue (Optional)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Water Supply, Lab Equipment, Exams"
                      value={subcategory}
                      onChange={(e) => setSubcategory(e.target.value)}
                      className="w-full rounded-xl border border-border bg-background px-4 py-2.5 focus:border-indigo-600 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {/* 5: Urgency Level */}
              <div>
                <label className="block text-sm font-bold text-muted-foreground mb-1.5">
                  Urgency Level
                </label>
                <div className="flex gap-3">
                  {["LOW", "NORMAL", "HIGH"].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setUrgency(level)}
                      className={`flex-1 py-2 rounded-xl border text-xs font-bold transition-colors ${
                        urgency === level
                          ? level === "HIGH"
                            ? "bg-rose-500/10 text-rose-600 border-rose-500"
                            : "bg-indigo-600 text-white border-indigo-600"
                          : "bg-background text-muted-foreground border-border hover:bg-muted"
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* 6: Complaint Details */}
              <div>
                <label className="block text-sm font-bold text-muted-foreground mb-1.5">
                  Complaint Details *
                </label>
                <textarea
                  rows={4}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your issue clearly with specific context (minimum 10 characters)..."
                  className="w-full rounded-xl border border-border bg-background p-4 text-sm focus:border-indigo-600 focus:outline-none resize-none"
                />
              </div>

              {/* 7: Read-Only Routing Information (Calculated by Backend) */}
              <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/5 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                    <Lock className="h-3.5 w-3.5 text-indigo-600" /> Automatic Routing Preview
                  </span>
                  <span className="text-[10px] font-bold text-indigo-600 bg-indigo-500/10 px-2 py-0.5 rounded-md uppercase tracking-wider">
                    Read-Only
                  </span>
                </div>

                {routingLoading ? (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground py-1">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-600" />
                    Calculating assigned authority...
                  </div>
                ) : routing ? (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs pt-1">
                    <div>
                      <span className="text-[10px] text-muted-foreground block">Routing Tag</span>
                      <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {routing.routingTag}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground block">Assigned Staff</span>
                      <span className="font-bold text-foreground block">
                        {routing.assignedStaffName}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        {routing.designation}
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-muted-foreground block">Official Email</span>
                      <span className="font-mono text-muted-foreground truncate block">
                        {routing.officialEmail}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Select a category to view the assigned recipient.
                  </p>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-md hover:bg-indigo-700 disabled:opacity-50 transition-colors mt-2"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>Submit Grievance</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
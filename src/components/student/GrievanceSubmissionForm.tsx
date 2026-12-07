"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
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

export interface StudentProfile {
  fullName: string;
  rollNo: string;
  email: string;
  department: string;
  gender?: string | null;
  residenceType?: string;
  hostelName?: string | null;
  roomNumber?: string | null;
}

interface Props {
  studentProfile: StudentProfile;
}

export function GrievanceSubmissionForm({ studentProfile }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [category, setCategory] = useState(
    studentProfile.residenceType === "HOSTELLER" || studentProfile.hostelName ? "HOSTEL" : "ACADEMIC"
  );
  const [subcategory, setSubcategory] = useState("");
  const [clubName, setClubName] = useState("Eyntra");
  const [urgency, setUrgency] = useState<"LOW" | "MEDIUM" | "HIGH">("MEDIUM");
  const [description, setDescription] = useState("");

  const [routing, setRouting] = useState<RoutingInfo | null>(null);
  const [routingLoading, setRoutingLoading] = useState(false);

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
      // preview error fails gracefully
    } finally {
      setRoutingLoading(false);
    }
  }, [category, clubName]);

  useEffect(() => {
    updateRoutingPreview();
  }, [updateRoutingPreview]);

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
      const res = await fetch("/api/student/grievances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          subcategory: subcategory.trim() || undefined,
          clubName: category === "CLUBS" ? clubName : undefined,
          urgency,
          description: description.trim(),
          context: `${studentProfile.department || "General"} | ${
            studentProfile.residenceType === "HOSTELLER" || studentProfile.hostelName
              ? studentProfile.hostelName || "Hostel"
              : "Day Scholar"
          }`,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to submit grievance.");
      }

      const trackingId = data.ticket?.ticketNumber || data.ticketNumber || "REGISTERED";
      setSuccess(`Ticket submitted successfully! Your tracking reference is #${trackingId}.`);

      setTimeout(() => {
        router.push("/student/grievances");
        router.refresh();
      }, 2000);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex items-center gap-3 border-b border-border pb-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive border border-destructive/20">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">File a Grievance</h1>
          <p className="text-xs text-muted-foreground">
            Submit an issue. The portal automatically routes it to the designated desk authority.
          </p>
        </div>
      </div>

      {success ? (
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-6 text-center space-y-2">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500 mb-2" />
          <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
            Ticket Received!
          </h3>
          <p className="text-sm text-emerald-600 dark:text-emerald-500 leading-relaxed font-mono">
            {success}
          </p>
          <p className="text-xs text-muted-foreground pt-2">
            Redirecting you to your active grievances list...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5 text-xs">
          {error && (
            <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3.5 text-xs text-destructive flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submitting Student Profile Info (Read-Only) */}
          <div className="rounded-2xl border border-border bg-muted/20 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5 uppercase tracking-wide">
                <User className="h-3.5 w-3.5 text-primary" /> Submitting As
              </span>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                <ShieldCheck className="h-3 w-3" /> Verified Student
              </span>
            </div>

            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="min-w-0">
                <span className="text-[10px] text-muted-foreground block">Name</span>
                <span className="font-semibold text-foreground truncate block">
                  {studentProfile.fullName}
                </span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-muted-foreground block">Roll / ID</span>
                <span className="font-mono font-semibold text-foreground break-all">
                  {studentProfile.rollNo}
                </span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-muted-foreground block">Department</span>
                <span className="font-medium text-foreground truncate block">
                  {studentProfile.department}
                </span>
              </div>
              <div className="min-w-0">
                <span className="text-[10px] text-muted-foreground block">Residence</span>
                <span className="font-medium text-foreground truncate block">
                  {studentProfile.residenceType === "HOSTELLER" || studentProfile.hostelName
                    ? studentProfile.hostelName || "Hostel Inmate"
                    : "Day Scholar"}
                </span>
              </div>
            </div>
          </div>

          {/* Category & Subcategory Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                className="w-full h-11 sm:h-10 rounded-xl border border-border bg-background px-3 text-base sm:text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
              >
                <option
                  value="HOSTEL"
                  disabled={studentProfile.residenceType !== "HOSTELLER" && !studentProfile.hostelName}
                >
                  Hostel {studentProfile.residenceType !== "HOSTELLER" && !studentProfile.hostelName ? "(Hostellers Only)" : ""}
                </option>
                <option value="MESS">Mess & Dining</option>
                <option value="CLUBS">Clubs & Societies</option>
                <option value="ACADEMIC">Academic & Department</option>
                <option value="FACILITY">Campus Facilities & Estate</option>
                <option value="LIBRARY">Central Library & Books</option>
                <option value="ADMINISTRATIVE">Administrative / Registrar</option>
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
                  className="w-full h-11 sm:h-10 rounded-xl border border-border bg-background px-3 text-base sm:text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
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
                  placeholder="e.g. Water Supply, Lab Terminal, Exam Schedule"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  className="w-full h-11 sm:h-10 rounded-xl border border-border bg-background px-3 text-base sm:text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            )}
          </div>

          {/* Urgency Level */}
          <div>
            <label className="block font-bold text-muted-foreground mb-1.5">
              Urgency Level *
            </label>
            <div className="flex gap-2.5">
              {[
                { id: "LOW", label: "Low" },
                { id: "MEDIUM", label: "Medium" },
                { id: "HIGH", label: "High" },
              ].map((level) => (
                <button
                  key={level.id}
                  type="button"
                  onClick={() => setUrgency(level.id as any)}
                  className={`flex-1 min-h-11 sm:min-h-9 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                    urgency === level.id
                      ? level.id === "HIGH"
                        ? "bg-rose-500/10 text-rose-500 border-rose-500/30"
                        : "bg-primary text-primary-foreground border-primary"
                      : "bg-background text-muted-foreground border-border hover:bg-muted"
                  }`}
                >
                  {level.label}
                </button>
              ))}
            </div>
          </div>

          {/* Complaint Details */}
          <div>
            <label className="block font-bold text-muted-foreground mb-1.5">
              Complaint Details *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your issue clearly with specific context (minimum 10 characters)..."
              className="w-full rounded-2xl border border-border bg-background p-3.5 text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary resize-none leading-relaxed"
            />
          </div>

          {/* Read-Only Routing Information */}
          <div className="rounded-2xl border border-border bg-muted/30 p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-foreground flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5 text-primary shrink-0" /> Automatic Routing Preview
              </span>
              <span className="text-[10px] font-mono font-bold text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-md uppercase tracking-wider">
                Read-Only
              </span>
            </div>

            {routingLoading ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground py-1">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                Calculating assigned authority...
              </div>
            ) : routing ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs pt-1">
                <div>
                  <span className="text-[10px] text-muted-foreground block">Routing Tag</span>
                  <span className="font-mono font-bold text-primary">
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
            className="w-full min-h-11 flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Dispatching Ticket...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Submit Grievance Petition</span>
              </>
            )}
          </button>
        </form>
      )}
    </div>
  );
}
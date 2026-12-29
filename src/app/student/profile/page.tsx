"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCelebration } from "@/components/ui/CelebrationOverlay";
import BackToHome from "@/components/navigation/BackToHome";
import { ChangeEmailModal } from "@/components/profile/ChangeEmailModal";
import { ProfileSkeleton } from "@/components/profile/ProfileSkeleton";
import { SemesterCorrectionCard } from "@/components/student/SemesterCorrectionCard";
import { HouseSelector, HOUSE_OPTIONS } from "@/components/student/HouseSelector";
import { VerificationStatusBanner } from "@/components/profile/VerificationStatusBanner";
import ActiveDevicesCard from "@/components/ActiveDevicesCard";
import ImageUploader from "@/components/ImageUploader";
import {
  GraduationCap,
  HeartPulse,
  AlertTriangle,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Loader2,
  LogOut,
  Edit3,
  X,
  Save,
  Users,
  Phone,
  ShieldCheck,
  Mail,
  Calendar,
  BookOpen,
  ArrowRight,
  ExternalLink,
  Plus,
  Home,
  ShieldAlert,
  Activity,
  Layers,
  MapPin,
  Clock,
  Building,
} from "lucide-react";

export type GrievanceStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "REJECTED"
  | "ESCALATED";

interface ComplaintItem {
  id: string;
  ticketNumber: string;
  createdAt: string;
  description: string;
  category?: string;
  status: GrievanceStatus | string;
}

interface StudentProfile {
  id: string;
  fullName: string;
  regNo: string;
  rollNo: string;
  email: string;
  phone?: string | null;
  gender: "MALE" | "FEMALE" | string;
  department: string;
  branch?: string | null;
  admissionType?: string;
  admissionYear?: number | null;
  academicYear?: string;
  currentSemester?: number | string;
  residenceType?: "HOSTELLER" | "DAY_SCHOLAR" | string;
  hostelName?: string | null;
  roomNumber?: string | null;
  house?: string | null;
  guardianName?: string | null;
  guardianPhone?: string | null;
  currentAddress?: string | null;
  permanentAddress?: string | null;
  bloodGroup?: string | null;
  medicalIssues?: string | null;
  emergencyContact?: string | null;
  profileImage?: string | null;
  verificationStatus?: "PENDING" | "APPROVED" | "NEEDS_CORRECTION";
  verificationNote?: string | null;
  verificationFlaggedFields?: string[];
  verifiedByName?: string | null;
  verifiedAt?: string | null;
}

const PHONE_REGEX = /^\+?[0-9]{10,13}$/;

export default function StudentProfilePage() {
  const router = useRouter();
  const { celebrate } = useCelebration();

  const [profile, setProfile] = useState<StudentProfile | null>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("student_session");
        return stored ? JSON.parse(stored) : null;
      } catch {
        return null;
      }
    }
    return null;
  });

  const [recentComplaints, setRecentComplaints] = useState<ComplaintItem[]>([]);
  const [totalComplaints, setTotalComplaints] = useState(0);
  const [isSyncing, setIsSyncing] = useState(!profile);
  const [pageError, setPageError] = useState<string | null>(null);

  // Edit Modal State
  const [isEditing, setIsEditing] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<StudentProfile>>({});
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

  const fetchProfileData = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/student/profile", { cache: "no-store" });

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("student_session");
        router.replace("/student/login");
        return;
      }

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to load profile.");
      }

      setProfile(data.student);
      setRecentComplaints(data.recentComplaints || []);
      setTotalComplaints(data.totalComplaints || 0);
      setEditForm(data.student);

      localStorage.setItem("student_session", JSON.stringify(data.student));
    } catch (error: unknown) {
      if (!profile) {
        setPageError(error instanceof Error ? error.message : "Failed to load profile.");
      }
    } finally {
      setIsSyncing(false);
    }
  }, [profile, router]);

  useEffect(() => {
    fetchProfileData();
  }, [fetchProfileData]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (e) {
      console.error("Logout API failed", e);
    }
    localStorage.removeItem("student_session");
    router.replace("/student/login");
  };

  const handlePhotoChange = async (newImageUrl: string | null) => {
    setProfile((prev) => (prev ? { ...prev, profileImage: newImageUrl } : null));

    try {
      const stored = localStorage.getItem("student_session");
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.profileImage = newImageUrl;
        localStorage.setItem("student_session", JSON.stringify(parsed));
        window.dispatchEvent(new Event("storage"));
      }

      await fetch("/api/auth/student/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileImage: newImageUrl }),
      });
    } catch (err) {
      console.error("Photo save failed:", err);
    }
  };

  const handleEmailUpdated = (newEmail: string) => {
    setProfile((prev) => (prev ? { ...prev, email: newEmail } : null));
    setEditForm((prev) => ({ ...prev, email: newEmail }));

    try {
      const stored = localStorage.getItem("student_session");
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.email = newEmail;
        localStorage.setItem("student_session", JSON.stringify(parsed));
      }
    } catch (err) {
      console.error("Failed to update student session storage:", err);
    }

    router.refresh();
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    const cleanPhone = editForm.phone?.trim() || null;
    const cleanEmergency = editForm.emergencyContact?.trim() || null;
    const cleanGuardianPhone = editForm.guardianPhone?.trim() || null;

    if (cleanPhone && !PHONE_REGEX.test(cleanPhone)) {
      setModalError("Primary student phone number must contain 10 to 13 digits.");
      return;
    }

    if (!cleanEmergency) {
      setModalError("Priority Emergency SOS contact is required.");
      return;
    }

    if (!PHONE_REGEX.test(cleanEmergency)) {
      setModalError("Emergency contact must contain 10 to 13 digits.");
      return;
    }

    if (cleanGuardianPhone && !PHONE_REGEX.test(cleanGuardianPhone)) {
      setModalError("Guardian phone number must contain 10 to 13 digits.");
      return;
    }

    const isHosteller = editForm.residenceType === "HOSTELLER";
    if (isHosteller && !editForm.hostelName?.trim()) {
      setModalError("Hostel block name is required for campus hostellers.");
      return;
    }

    setEditLoading(true);

    try {
      const payload = {
        phone: cleanPhone,
        residenceType: editForm.residenceType || "DAY_SCHOLAR",
        hostelName: isHosteller ? editForm.hostelName?.trim() || null : null,
        roomNumber: isHosteller ? editForm.roomNumber?.trim() || null : null,
        house: editForm.house || null,
        currentAddress: editForm.currentAddress?.trim() || null,
        permanentAddress: editForm.permanentAddress?.trim() || null,
        guardianName: editForm.guardianName?.trim() || null,
        guardianPhone: cleanGuardianPhone,
        bloodGroup: editForm.bloodGroup || null,
        medicalIssues: editForm.medicalIssues?.trim() || null,
        emergencyContact: cleanEmergency,
        profileImage: editForm.profileImage || profile?.profileImage || null,
      };

      const res = await fetch("/api/auth/student/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);

      setProfile(data.student);
      localStorage.setItem("student_session", JSON.stringify(data.student));
      setIsEditing(false);
      celebrate({
        level: "small",
        title: "Your profile is looking good!",
        message: "Your changes have been saved successfully.",
      });
    } catch (err: unknown) {
      setModalError(err instanceof Error ? err.message : "Failed to update profile records.");
    } finally {
      setEditLoading(false);
    }
  };

  if (isSyncing && !profile) {
    return <ProfileSkeleton />;
  }

  if (pageError && !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4 text-foreground">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
            <XCircle className="h-6 w-6" />
          </div>
          <h1 className="text-base font-bold text-foreground">Unable to Retrieve Profile</h1>
          <p className="mt-1.5 text-xs text-muted-foreground">{pageError}</p>
          <button
            onClick={handleLogout}
            className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm hover:opacity-90 transition-all cursor-pointer"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="min-h-screen bg-background pb-16 text-foreground transition-colors duration-200">
      {/* Top Header Identity Card */}
      <header className="border-b border-border bg-card/40 backdrop-blur-md pt-5 pb-7">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-4">
            <VerificationStatusBanner
              accountType="STUDENT"
              profile={profile}
              onUpdated={(updated) => {
                setProfile(updated as StudentProfile);
                localStorage.setItem("student_session", JSON.stringify(updated));
              }}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3">
            <BackToHome fallbackHref="/dashboard" currentPage="Profile" className="!mb-0" />

            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 min-h-10 sm:min-h-8 rounded-xl border border-border bg-muted/40 hover:bg-muted px-3 py-1.5 text-xs font-semibold text-foreground transition"
              >
                <span>Dashboard Overview</span>
                <ArrowRight className="h-3 w-3" />
              </Link>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified
              </span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pt-3">
            <div className="flex flex-col min-[420px]:flex-row min-[420px]:items-center gap-4 sm:gap-5 min-w-0">
              <div className="shrink-0">
                <ImageUploader
                  currentImageUrl={profile.profileImage}
                  onImageChange={handlePhotoChange}
                  folder="student-avatars"
                  aspectRatio="square"
                  maxTargetKB={150}
                  label="Student Photo"
                />
              </div>

              <div className="space-y-1.5 min-w-0">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground capitalize break-words">
                  {profile.fullName}
                </h1>

                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                    <GraduationCap className="h-4 w-4 text-primary shrink-0" />
                    <span>{profile.department}</span>
                  </span>
                  <span>•</span>
                  <span>Semester {profile.currentSemester}</span>
                  <span>•</span>
                  <span className="capitalize">
                    {profile.admissionType?.replace(/_/g, " ").toLowerCase()}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-1 font-mono text-[11px]">
                  <span className="rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1 text-muted-foreground">
                    Roll: <strong className="text-foreground">{profile.rollNo}</strong>
                  </span>
                  <span className="rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1 text-muted-foreground">
                    Reg: <strong className="text-foreground">{profile.regNo}</strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditForm(profile);
                  setModalError(null);
                  setIsEditing(true);
                }}
                className="flex-1 sm:flex-initial min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-semibold text-foreground shadow-sm hover:bg-muted/70 transition-colors cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5 text-primary" />
                <span>Edit Profile</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="flex-1 sm:flex-initial min-h-11 inline-flex items-center justify-center gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-2.5 text-xs font-semibold text-destructive hover:bg-destructive/20 transition-colors cursor-pointer shadow-sm"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* 7:5 Ratio Proportional Layout */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start w-full">
          {/* Left Column (58.33% share) */}
          <div className="w-full lg:w-[58.333%] min-w-0 space-y-6">
            {/* Academic Information Card */}
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-border">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-primary/10 text-primary">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-foreground">Academic Information</h2>
                    <p className="text-[11px] text-muted-foreground">
                      University enrollment & program records
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-muted-foreground uppercase font-bold tracking-wider">
                  Verified Data
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {/* Email */}
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <Mail className="h-3 w-3 text-primary" /> Campus Email
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsEmailModalOpen(true)}
                      className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
                    >
                      Update
                    </button>
                  </div>
                  <span className="font-semibold text-foreground truncate block font-mono text-xs">
                    {profile.email}
                  </span>
                </div>

                {/* Primary Contact */}
                {profile.phone && (
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Phone className="h-3 w-3 text-primary" /> Student Contact
                  </span>
                  <span className="font-semibold text-foreground block font-mono text-xs">
                    {profile.phone}
                  </span>
                </div>
                )}

                {/* Registered Gender */}
                {profile.gender && (
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Layers className="h-3 w-3 text-primary" /> Registered Gender
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">
                      {profile.gender === "MALE"
                        ? "Male"
                        : profile.gender === "FEMALE"
                        ? "Female"
                        : profile.gender}
                    </span>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      Read Only
                    </span>
                  </div>
                </div>
                )}

                {/* Academic Batch */}
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="h-3 w-3 text-primary" /> Academic Session
                  </span>
                  <span className="font-semibold text-foreground block">
                    {profile.admissionYear ? `${profile.admissionYear} Batch · ` : ""}
                    {profile.academicYear || "Current Academic Session"}
                  </span>
                </div>

                {/* Campus House */}
                {(() => {
                  const matchedHouse = HOUSE_OPTIONS.find(
                    (h) => h.value === String(profile.house || "").toUpperCase()
                  );
                  return (
                    <div className="sm:col-span-2 rounded-xl border border-border/80 bg-muted/20 p-3.5 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                        <ShieldCheck className="h-3 w-3 text-primary" /> Campus House
                      </span>
                      {matchedHouse ? (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${matchedHouse.activeClass}`}
                        >
                          <span className={`h-2 w-2 rounded-full ${matchedHouse.dotClass}`} />
                          {matchedHouse.label}
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-muted-foreground">
                          Not selected
                        </span>
                      )}
                    </div>
                  );
                })()}

                {/* Campus Housing Assignment */}
                <div className="sm:col-span-2 rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <Home className="h-3 w-3 text-primary" /> Campus Housing Allotment
                    </span>
                    <span className="rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                      {profile.residenceType === "HOSTELLER"
                        ? "Hostel Resident"
                        : "Day Scholar"}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-foreground flex items-center gap-1.5 pt-0.5">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    <span>
                      {profile.residenceType === "HOSTELLER"
                        ? `${profile.hostelName || (profile.gender === "FEMALE" ? "Girls Hostel" : "Boys Hostel")}${
                            profile.roomNumber ? ` — Room ${profile.roomNumber}` : ""
                          }`
                        : "Day Scholar • Off-Campus Commuter"}
                    </span>
                  </div>
                </div>
              </div>

              <SemesterCorrectionCard
                department={profile.department}
                admissionYear={profile.admissionYear}
                academicYear={profile.academicYear}
                currentSemester={Number(profile.currentSemester) || 1}
                onProfileSync={() => {
                  void fetchProfileData();
                }}
              />
            </section>

            {/* Grievance Ledger Card */}
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 mb-4 border-b border-border">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-2 rounded-xl bg-destructive/10 text-destructive shrink-0">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-foreground">Support & Grievances</h2>
                    <p className="text-[11px] text-muted-foreground">
                      Historical records of redressal queries
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/student/grievances"
                    className="inline-flex items-center gap-1 min-h-10 sm:min-h-8 rounded-xl border border-border bg-muted/30 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
                  >
                    <span>View All</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                  <Link
                    href="/student/grievances/new"
                    className="inline-flex items-center gap-1 min-h-10 sm:min-h-8 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-90 transition-all"
                  >
                    <Plus className="h-3 w-3" />
                    <span>File New</span>
                  </Link>
                </div>
              </div>

              {recentComplaints.length === 0 ? (
                <div className="rounded-xl border border-border/80 bg-muted/10 p-6 text-center text-muted-foreground">
                  <CheckCircle2 className="mx-auto mb-1.5 h-6 w-6 text-emerald-500/80" />
                  <p className="text-xs font-semibold text-foreground">No active grievances</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5">
                    Your account has no unresolved support tickets.
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recentComplaints.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-border/80 bg-muted/20 p-3.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:border-border transition-colors"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded text-[10px]">
                            {item.ticketNumber}
                          </span>
                          <span className="text-[10px] text-muted-foreground font-mono flex items-center gap-1" suppressHydrationWarning>
                            <Clock className="h-2.5 w-2.5" />
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-foreground font-medium truncate text-xs">
                          {item.description}
                        </p>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 self-start sm:self-center border ${
                          item.status === "PENDING"
                            ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                            : item.status === "RESOLVED"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                            : item.status === "REJECTED"
                            ? "bg-destructive/10 text-destructive border-destructive/20"
                            : item.status === "ESCALATED"
                            ? "bg-purple-500/10 text-purple-600 border-purple-500/20"
                            : "bg-blue-500/10 text-blue-600 border-blue-500/20"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}

                  <div className="pt-2 text-center">
                    <Link
                      href="/student/grievances"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline transition-colors"
                    >
                      <span>Open redressal tracking ledger ({totalComplaints})</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right Column (41.66% share) */}
          <aside className="w-full lg:w-[41.666%] min-w-0 space-y-6">
            {/* Medical & Emergency Diagnostic Panel */}
            {(profile.bloodGroup || profile.emergencyContact || profile.medicalIssues) && (
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-2.5 pb-3.5 mb-4 border-b border-border">
                <div className="p-2 rounded-xl bg-destructive/10 text-destructive">
                  <HeartPulse className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-foreground">Medical & Emergency</h2>
                  <p className="text-[11px] text-muted-foreground">
                    Critical health profile credentials
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                {/* Blood Group Tile */}
                {profile.bloodGroup && profile.bloodGroup !== "Unknown" && (
                <div className="flex items-center justify-between rounded-xl border border-border/80 bg-muted/20 p-3.5">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-destructive" />
                    <span className="font-semibold text-muted-foreground">Blood Group</span>
                  </div>
                  <span className="rounded-lg bg-destructive/10 border border-destructive/20 px-2.5 py-0.5 font-mono font-black text-destructive text-xs">
                    {profile.bloodGroup}
                  </span>
                </div>
                )}

                {/* Emergency Contact */}
                {profile.emergencyContact && (
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Priority Emergency SOS Contact
                  </span>
                  <span className="font-bold text-foreground font-mono text-sm block">
                    {profile.emergencyContact}
                  </span>
                </div>
                )}

                {/* Medical Notes */}
                {profile.medicalIssues && (
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Documented Allergies & Conditions
                  </span>
                  <p className="text-muted-foreground text-xs leading-relaxed pt-0.5">
                    {profile.medicalIssues}
                  </p>
                </div>
                )}
              </div>
            </section>
            )}

            {/* Parent & Guardian Information */}
            {(profile.guardianName || profile.guardianPhone) && (
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-2.5 pb-3.5 mb-4 border-b border-border">
                <div className="p-2 rounded-xl bg-primary/10 text-primary">
                  <Users className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-foreground">Guardian Contacts</h2>
                  <p className="text-[11px] text-muted-foreground">Primary parental information</p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                {profile.guardianName && (
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Parent / Guardian Name
                  </span>
                  <span className="font-semibold text-foreground text-sm block">
                    {profile.guardianName}
                  </span>
                </div>
                )}

                {profile.guardianPhone && (
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Guardian Phone Number
                  </span>
                  <span className="font-semibold text-foreground text-sm block font-mono">
                    {profile.guardianPhone}
                  </span>
                </div>
                )}
              </div>
            </section>
            )}

            {/* Institutional Response Banner */}
            <div className="rounded-2xl border border-border/70 bg-muted/20 p-4 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 text-foreground font-bold">
                <ShieldAlert className="h-4 w-4 text-primary" />
                <span>Campus Assistance Desk</span>
              </div>
              <p className="text-muted-foreground text-[11px] leading-relaxed">
                For ambulance dispatch or security support, contact the Campus Emergency Control
                Room through internal extension 101.
              </p>
            </div>
          </aside>
        </div>

        <div className="mt-6">
          <ActiveDevicesCard redirectOnLogout="/student/login" />
        </div>
      </main>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-2xl space-y-4 max-h-[90dvh] overflow-y-auto overscroll-contain">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
              <div className="min-w-0">
                <h3 className="text-base font-bold text-foreground">Edit Student Information</h3>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Update primary contact, residential allocation, guardian details, and emergency health record
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setIsEditing(false)}
                className="shrink-0 h-10 w-10 sm:h-8 sm:w-8 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Phone Number</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={editForm.phone || ""}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    placeholder="10-digit mobile"
                    className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Blood Group</label>
                  <select
                    value={editForm.bloodGroup || "Unknown"}
                    onChange={(e) => setEditForm({ ...editForm, bloodGroup: e.target.value })}
                    className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none cursor-pointer"
                  >
                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-", "Unknown"].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Competition House Selector (Optional) */}
              <div className="border-t border-border pt-3">
                <HouseSelector
                  value={editForm.house}
                  onChange={(next) => setEditForm({ ...editForm, house: next })}
                  compact
                />
              </div>

              {/* Campus Residence Mode Switcher */}
              <div className="space-y-1.5 border-t border-border pt-3">
                <label className="font-semibold text-muted-foreground">
                  Residential Accommodations
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEditForm({
                        ...editForm,
                        residenceType: "DAY_SCHOLAR",
                        hostelName: null,
                        roomNumber: null,
                      })
                    }
                    className={`min-h-11 sm:min-h-9 py-2 px-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      editForm.residenceType === "DAY_SCHOLAR"
                        ? "bg-primary text-primary-foreground border-primary shadow-xs"
                        : "bg-background text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    <Home className="h-3.5 w-3.5" />
                    <span>Day Scholar</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setEditForm({
                        ...editForm,
                        residenceType: "HOSTELLER",
                        hostelName:
                          editForm.hostelName ||
                          (profile.gender === "FEMALE" ? "Girls Hostel" : "Boys Hostel"),
                      })
                    }
                    className={`min-h-11 sm:min-h-9 py-2 px-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      editForm.residenceType === "HOSTELLER"
                        ? "bg-primary text-primary-foreground border-primary shadow-xs"
                        : "bg-background text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    <Building className="h-3.5 w-3.5" />
                    <span>Hosteller</span>
                  </button>
                </div>
              </div>

              {/* Conditional Hosteller Inputs */}
              {editForm.residenceType === "HOSTELLER" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-muted/20 border border-border rounded-xl">
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Hostel Block Name *</label>
                    <input
                      type="text"
                      required
                      value={editForm.hostelName || ""}
                      onChange={(e) => setEditForm({ ...editForm, hostelName: e.target.value })}
                      placeholder="e.g. Boys Hostel 1"
                      className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Room Number</label>
                    <input
                      type="text"
                      value={editForm.roomNumber || ""}
                      onChange={(e) => setEditForm({ ...editForm, roomNumber: e.target.value })}
                      placeholder="e.g. B-204"
                      className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none font-mono"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Current Residence Address</label>
                <input
                  type="text"
                  value={editForm.currentAddress || ""}
                  onChange={(e) => setEditForm({ ...editForm, currentAddress: e.target.value })}
                  placeholder="Local hostel or rental accommodation"
                  className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Permanent Family Address</label>
                <input
                  type="text"
                  value={editForm.permanentAddress || ""}
                  onChange={(e) => setEditForm({ ...editForm, permanentAddress: e.target.value })}
                  placeholder="Native hometown residential address"
                  className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-border pt-3">
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Guardian Name</label>
                  <input
                    type="text"
                    value={editForm.guardianName || ""}
                    onChange={(e) => setEditForm({ ...editForm, guardianName: e.target.value })}
                    className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Guardian Phone</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={editForm.guardianPhone || ""}
                    onChange={(e) => setEditForm({ ...editForm, guardianPhone: e.target.value })}
                    placeholder="10-digit mobile"
                    className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="border-t border-border pt-3 space-y-1">
                <label className="font-semibold text-destructive">Priority Emergency SOS Contact *</label>
                <input
                  type="tel"
                  inputMode="numeric"
                  required
                  value={editForm.emergencyContact || ""}
                  onChange={(e) => setEditForm({ ...editForm, emergencyContact: e.target.value })}
                  placeholder="Immediate emergency contact number"
                  className="w-full min-h-11 sm:min-h-9 rounded-xl border border-destructive/40 bg-destructive/5 px-3 py-2 text-base sm:text-xs text-foreground focus:border-destructive focus:outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Medical Notes / Known Allergies</label>
                <textarea
                  rows={2}
                  value={editForm.medicalIssues || ""}
                  onChange={(e) => setEditForm({ ...editForm, medicalIssues: e.target.value })}
                  placeholder="Specify any allergies, chronic medications, or conditions..."
                  className="w-full rounded-xl border border-border bg-background p-2.5 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none resize-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="min-h-11 sm:min-h-9 rounded-xl border border-border px-4 py-2 font-medium text-muted-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="min-h-11 sm:min-h-9 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 font-bold text-primary-foreground shadow-sm hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {editLoading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Email OTP Modal */}
      {profile && (
        <ChangeEmailModal
          isOpen={isEmailModalOpen}
          onClose={() => setIsEmailModalOpen(false)}
          currentEmail={profile.email}
          onEmailUpdated={handleEmailUpdated}
        />
      )}
    </div>
  );
}
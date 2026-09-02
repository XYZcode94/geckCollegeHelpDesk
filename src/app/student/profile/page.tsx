"use client";

import React, { useCallback, useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import BackToHome from "@/components/navigation/BackToHome";
import { ChangeEmailModal } from "@/components/profile/ChangeEmailModal";
import { ProfileSkeleton } from "@/components/profile/ProfileSkeleton";
import {
  GraduationCap,
  HeartPulse,
  AlertTriangle,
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
  Camera,
  Trash2,
} from "lucide-react";

interface ComplaintItem {
  id: string;
  ticketNumber: string;
  createdAt: string;
  description: string;
  status: "PENDING" | "RESOLVED" | "IN_PROGRESS" | string;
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
  academicYear?: string;
  currentSemester?: number | string;
  residenceType?: "HOSTELLER" | "DAY_SCHOLAR" | string;
  hostelName?: string | null;
  roomNumber?: string | null;
  guardianName?: string | null;
  guardianPhone?: string | null;
  currentAddress?: string | null;
  bloodGroup?: string | null;
  medicalIssues?: string | null;
  emergencyContact?: string | null;
  profileImage?: string | null;
}

export default function StudentProfilePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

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
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  // Edit Modal State
  const [isEditing, setIsEditing] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editForm, setEditForm] = useState<Partial<StudentProfile>>({});
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

  const fetchProfileData = useCallback(async () => {
    try {
      const res = await fetch("/api/student/profile", { cache: "no-store" });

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
    } catch (error: any) {
      if (!profile) {
        setPageError(error.message);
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
    window.location.href = "/student/login";
  };

  // Direct Avatar Change
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp", "image/jpg"].includes(file.type)) {
      alert("Please upload a valid image file (PNG, JPG, WebP).");
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      alert("Image size cannot exceed 4MB.");
      return;
    }

    setIsUploadingPhoto(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      setProfile((prev) => (prev ? { ...prev, profileImage: base64 } : null));

      try {
        const stored = localStorage.getItem("student_session");
        if (stored) {
          const parsed = JSON.parse(stored);
          parsed.profileImage = base64;
          localStorage.setItem("student_session", JSON.stringify(parsed));
        }

        await fetch("/api/student/profile", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profileImage: base64 }),
        });
      } catch (err) {
        console.error("Photo save failed:", err);
      } finally {
        setIsUploadingPhoto(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setProfile((prev) => (prev ? { ...prev, profileImage: null } : null));
    try {
      await fetch("/api/student/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileImage: null }),
      });
    } catch (err) {
      console.error("Remove photo failed:", err);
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
    setEditLoading(true);

    try {
      const payload = {
        phone: editForm.phone?.trim() || null,
        currentAddress: editForm.currentAddress?.trim() || null,
        guardianName: editForm.guardianName?.trim() || null,
        guardianPhone: editForm.guardianPhone?.trim() || null,
        bloodGroup: editForm.bloodGroup || null,
        medicalIssues: editForm.medicalIssues?.trim() || null,
        emergencyContact: editForm.emergencyContact?.trim() || null,
        profileImage: editForm.profileImage || profile?.profileImage || null,
      };

      const res = await fetch("/api/student/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.message);

      setProfile(data.student);
      localStorage.setItem("student_session", JSON.stringify(data.student));
      setIsEditing(false);
    } catch (err: any) {
      alert(err.message || "Failed to update profile");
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
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png, image/jpeg, image/webp"
        className="hidden"
        onChange={handlePhotoSelect}
      />

      {/* ── Top Header Identity Card ── */}
      <header className="border-b border-border bg-card/40 backdrop-blur-md pt-5 pb-7">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Breadcrumbs & Global Status */}
          <div className="flex items-center justify-between pb-3">
            <BackToHome currentPage="Profile" className="!mb-0" />

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verfied
              </span>
            </div>
          </div>

          {/* Student Profile Header Strip */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pt-3">
            <div className="flex items-center gap-5 min-w-0">
              
              {/* Clean Framed Avatar with Corner Camera Trigger */}
              <div className="relative group shrink-0">
                <div className="h-24 w-24 sm:h-28 sm:w-28 rounded-2xl border-2 border-border/80 bg-muted/30 overflow-hidden shadow-sm flex items-center justify-center">
                  {isUploadingPhoto ? (
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  ) : profile.profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.profileImage}
                      alt={profile.fullName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-3xl font-black text-muted-foreground uppercase">
                      {profile.fullName.charAt(0)}
                    </div>
                  )}
                </div>

                {/* Floating Quick Camera Button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-md hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all cursor-pointer"
                  title="Upload New Photo"
                >
                  <Camera className="h-4 w-4" />
                </button>

                {profile.profileImage && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-sm hover:text-destructive hover:bg-destructive/10 transition-colors"
                    title="Remove Photo"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>

              {/* Bio & Academic Identity */}
              <div className="space-y-1.5 min-w-0">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground capitalize truncate">
                  {profile.fullName}
                </h1>

                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                    <GraduationCap className="h-4 w-4 text-primary" />
                    {profile.department}
                  </span>
                  <span>•</span>
                  <span>Semester {profile.currentSemester}</span>
                  <span>•</span>
                  <span className="capitalize">{profile.admissionType?.replace(/_/g, " ").toLowerCase()}</span>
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

            {/* Header Action Buttons */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditForm(profile);
                  setIsEditing(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-semibold text-foreground shadow-sm hover:bg-muted/70 transition-colors cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5 text-primary" />
                <span>Edit Profile</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-xl border border-destructive/20 bg-destructive/10 px-4 py-2.5 text-xs font-semibold text-destructive hover:bg-destructive/20 transition-colors cursor-pointer shadow-sm"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ── Strict 7:5 Ratio Proportional Layout ── */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-6 items-start w-full">
          
          {/* ── Left Column (7/12 share = 58.33%) ── */}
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
                    <p className="text-[11px] text-muted-foreground">University enrollment & program records</p>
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
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Phone className="h-3 w-3 text-primary" /> Student Contact
                  </span>
                  <span className="font-semibold text-foreground block font-mono text-xs">
                    {profile.phone || "Not Provided"}
                  </span>
                </div>

                {/* Registered Gender */}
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
                        : "Not Specified"}
                    </span>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                      Read Only
                    </span>
                  </div>
                </div>

                {/* Academic Batch */}
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Calendar className="h-3 w-3 text-primary" /> Academic Session
                  </span>
                  <span className="font-semibold text-foreground block">
                    {profile.academicYear || "Current Academic Session"}
                  </span>
                </div>

                {/* Campus Housing Assignment */}
                <div className="sm:col-span-2 rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                      <Home className="h-3 w-3 text-primary" /> Campus Housing Allotment
                    </span>
                    <span className="rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                      {profile.residenceType === "HOSTELLER" ? "Hostel Resident" : "Day Scholar"}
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
            </section>

            {/* Grievance Ledger Card */}
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-border">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-destructive/10 text-destructive">
                    <AlertTriangle className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-foreground">Support & Grievances</h2>
                    <p className="text-[11px] text-muted-foreground">Historical records of redressal queries</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    href="/student/grievances/track"
                    className="inline-flex items-center gap-1 rounded-xl border border-border bg-muted/30 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
                  >
                    <span>View All</span>
                    <ArrowRight className="h-3 w-3" />
                  </Link>
                  <Link
                    href="/student/grievances/new"
                    className="inline-flex items-center gap-1 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-90 transition-all"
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
                          <span className="text-[10px] text-muted-foreground font-mono flex items-center gap-1">
                            <Clock className="h-2.5 w-2.5" />
                            {new Date(item.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-foreground font-medium truncate text-xs">{item.description}</p>
                      </div>

                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 self-start sm:self-center border ${
                          item.status === "PENDING"
                            ? "bg-amber-500/10 text-amber-600 border-amber-500/20"
                            : item.status === "RESOLVED"
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                            : "bg-blue-500/10 text-blue-600 border-blue-500/20"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}

                  <div className="pt-2 text-center">
                    <Link
                      href="/student/grievances/track"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline transition-colors"
                    >
                      <span>Open redressal tracking ledger</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* ── Right Column (5/12 share = 41.66%) ── */}
          <aside className="w-full lg:w-[41.666%] min-w-0 space-y-6">
            
            {/* Medical & Emergency Diagnostic Panel */}
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-2.5 pb-3.5 mb-4 border-b border-border">
                <div className="p-2 rounded-xl bg-destructive/10 text-destructive">
                  <HeartPulse className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-foreground">Medical & Emergency</h2>
                  <p className="text-[11px] text-muted-foreground">Critical health profile credentials</p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                {/* Blood Group Tile */}
                <div className="flex items-center justify-between rounded-xl border border-border/80 bg-muted/20 p-3.5">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-destructive" />
                    <span className="font-semibold text-muted-foreground">Blood Group</span>
                  </div>
                  <span className="rounded-lg bg-destructive/10 border border-destructive/20 px-2.5 py-0.5 font-mono font-black text-destructive text-xs">
                    {profile.bloodGroup || "N/A"}
                  </span>
                </div>

                {/* Emergency Contact */}
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Emergency Phone Number
                  </span>
                  <span className="font-bold text-foreground font-mono text-sm block">
                    {profile.emergencyContact || "Not Recorded"}
                  </span>
                </div>

                {/* Medical Notes */}
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Documented Allergies & Conditions
                  </span>
                  <p className="text-muted-foreground text-xs leading-relaxed pt-0.5">
                    {profile.medicalIssues || "No known allergies or medical issues recorded on file."}
                  </p>
                </div>
              </div>
            </section>

            {/* Parent & Guardian Information */}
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
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Parent / Guardian Name
                  </span>
                  <span className="font-semibold text-foreground text-sm block">
                    {profile.guardianName || "Not Recorded"}
                  </span>
                </div>

                <div className="rounded-xl border border-border/80 bg-muted/20 p-3.5 space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Guardian Phone Number
                  </span>
                  <span className="font-semibold text-foreground text-sm block font-mono">
                    {profile.guardianPhone || "Not Recorded"}
                  </span>
                </div>
              </div>
            </section>

            {/* Institutional Response Banner */}
            <div className="rounded-2xl border border-border/70 bg-muted/20 p-4 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 text-foreground font-bold">
                <ShieldAlert className="h-4 w-4 text-primary" />
                <span>Campus Assistance Desk</span>
              </div>
              <p className="text-muted-foreground text-[11px] leading-relaxed">
                For ambulance dispatch or security support, contact the Campus Emergency Control Room through internal extension 101.
              </p>
            </div>
          </aside>
        </div>
      </main>

      {/* ── Edit Profile Modal ── */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <h3 className="text-base font-bold text-foreground">Edit Student Information</h3>
                <p className="text-[11px] text-muted-foreground">
                  Update primary contact, guardian details, and emergency health record
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Phone Number</label>
                  <input
                    type="tel"
                    value={editForm.phone || ""}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Blood Group</label>
                  <select
                    value={editForm.bloodGroup || "O+"}
                    onChange={(e) => setEditForm({ ...editForm, bloodGroup: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none cursor-pointer"
                  >
                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-", "Unknown"].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Current Residence Address</label>
                <input
                  type="text"
                  value={editForm.currentAddress || ""}
                  onChange={(e) => setEditForm({ ...editForm, currentAddress: e.target.value })}
                  placeholder="City, State"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-border pt-3">
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Guardian Name</label>
                  <input
                    type="text"
                    value={editForm.guardianName || ""}
                    onChange={(e) => setEditForm({ ...editForm, guardianName: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Guardian Phone</label>
                  <input
                    type="tel"
                    value={editForm.guardianPhone || ""}
                    onChange={(e) => setEditForm({ ...editForm, guardianPhone: e.target.value })}
                    className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="border-t border-border pt-3 space-y-1">
                <label className="font-semibold text-muted-foreground">Emergency Contact *</label>
                <input
                  type="tel"
                  required
                  value={editForm.emergencyContact || ""}
                  onChange={(e) => setEditForm({ ...editForm, emergencyContact: e.target.value })}
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground focus:border-primary focus:outline-none font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Medical Notes / Known Allergies</label>
                <textarea
                  rows={2}
                  value={editForm.medicalIssues || ""}
                  onChange={(e) => setEditForm({ ...editForm, medicalIssues: e.target.value })}
                  placeholder="Specify any allergies, chronic medications, or conditions..."
                  className="w-full rounded-xl border border-border bg-background p-2.5 text-xs text-foreground focus:border-primary focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="rounded-xl border border-border px-3.5 py-1.5 font-medium text-muted-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-1.5 font-bold text-primary-foreground shadow-sm hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer"
                >
                  {editLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Change Email OTP Modal ── */}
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
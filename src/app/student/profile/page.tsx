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
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Building,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  GraduationCap,
  HeartPulse,
  Home,
  IdCard,
  Layers,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Save,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";

export type GrievanceStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "REJECTED"
  | "ESCALATED";

type ProfileTab = "contact" | "health" | "academic" | "grievances" | "security";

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
  emailVerified?: boolean;
  emailVerifiedAt?: string | null;
  phoneVerified?: boolean;
  phoneVerifiedAt?: string | null;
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

function shortBranchName(raw?: string | null): string {
  if (!raw) return "—";
  return raw
    .replace("Computer Science & Engineering (AI & Machine Learning)", "CSE (AI & ML)")
    .replace("Computer Science & Engineering", "CSE")
    .replace("Electronics & Communication Engineering", "ECE")
    .replace("Electrical Engineering", "EE")
    .replace("Mechanical Engineering", "MECH")
    .replace("Civil Engineering", "CIVIL");
}

function VerificationPill({ verified, label }: { verified: boolean; label?: string }) {
  return verified ? (
    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 shrink-0">
      <CheckCircle2 className="h-3 w-3" />
      <span>{label || "Verified"}</span>
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-400 shrink-0">
      <AlertCircle className="h-3 w-3" />
      <span>{label || "Not verified"}</span>
    </span>
  );
}

function ProfileRow({
  icon: Icon,
  label,
  value,
  mono = false,
  badge,
  subActionLabel,
  onEdit,
  editLabel,
  dotClass,
  readOnlyTag,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value?: string | null;
  mono?: boolean;
  badge?: React.ReactNode;
  subActionLabel?: string;
  onEdit?: () => void;
  editLabel?: string;
  dotClass?: string;
  readOnlyTag?: string;
}) {
  return (
    <div className="flex items-center gap-3.5 px-4 sm:px-5 py-3.5 hover:bg-muted/30 transition-colors">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary border border-primary/15">
        <Icon className="h-4 w-4" />
      </div>

      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
            {label}
          </span>
          {readOnlyTag ? (
            <span className="rounded bg-muted px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-muted-foreground">
              {readOnlyTag}
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {dotClass ? <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${dotClass}`} /> : null}
          <span
            className={`text-sm font-semibold break-words ${
              value ? "text-foreground" : "text-muted-foreground font-medium"
            } ${mono && value ? "font-mono text-[13px]" : ""}`}
          >
            {value || "Not provided"}
          </span>
          {badge}
        </div>
      </div>

      {onEdit ? (
        <button
          type="button"
          onClick={onEdit}
          aria-label={editLabel || `Edit ${label}`}
          title={subActionLabel || `Edit ${label}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted/50 text-primary hover:bg-primary/10 hover:border-primary/30 transition-colors cursor-pointer"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      ) : null}
    </div>
  );
}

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

  const [activeTab, setActiveTab] = useState<ProfileTab>("contact");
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
    setProfile((prev) =>
      prev ? { ...prev, email: newEmail, emailVerified: true } : null
    );
    setEditForm((prev) => ({ ...prev, email: newEmail, emailVerified: true }));

    try {
      const stored = localStorage.getItem("student_session");
      if (stored) {
        const parsed = JSON.parse(stored);
        parsed.email = newEmail;
        parsed.emailVerified = true;
        localStorage.setItem("student_session", JSON.stringify(parsed));
      }
    } catch (err) {
      console.error("Failed to update student session storage:", err);
    }

    router.refresh();
  };

  const openEditModal = () => {
    if (!profile) return;
    setEditForm(profile);
    setModalError(null);
    setIsEditing(true);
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
        <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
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

  const matchedHouse = HOUSE_OPTIONS.find(
    (h) => h.value === String(profile.house || "").toUpperCase()
  );

  const residenceDisplay =
    profile.residenceType === "HOSTELLER"
      ? profile.hostelName || (profile.gender === "FEMALE" ? "Girls Hostel" : "Boys Hostel")
      : "Day Scholar";

  const isAccountVerified =
    !profile.verificationStatus || profile.verificationStatus === "APPROVED";

  const tabs: { key: ProfileTab; label: string; icon: typeof Home; count?: number }[] = [
    { key: "contact", label: "Contact", icon: Home },
    { key: "health", label: "Health", icon: HeartPulse },
    { key: "academic", label: "Academic", icon: GraduationCap },
    { key: "grievances", label: "Grievances", icon: AlertTriangle, count: totalComplaints },
    { key: "security", label: "Security", icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-background pb-20 text-foreground transition-colors duration-200">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-6 space-y-5">
        {/* Top Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <BackToHome fallbackHref="/dashboard" currentPage="My Profile" className="!mb-0" />
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 min-h-9 rounded-xl border border-border bg-card hover:bg-muted px-3 py-1.5 text-xs font-semibold text-foreground transition shadow-2xs"
            >
              <span>Dashboard</span>
              <ArrowRight className="h-3.5 w-3.5 text-primary" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 min-h-9 rounded-xl border border-destructive/25 bg-destructive/10 px-3 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/20 transition cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        <VerificationStatusBanner
          accountType="STUDENT"
          profile={profile}
          onUpdated={(updated) => {
            setProfile(updated as StudentProfile);
            localStorage.setItem("student_session", JSON.stringify(updated));
          }}
        />

        {/* Flagship App-Inspired Hero Identity Card */}
        <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 sm:p-7 shadow-sm">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />

          <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex flex-col min-[420px]:flex-row min-[420px]:items-center gap-4 sm:gap-5 min-w-0">
              <div className="relative shrink-0">
                <div className="rounded-full p-1 ring-2 ring-primary/30 bg-background">
                  <ImageUploader
                    currentImageUrl={profile.profileImage}
                    onImageChange={handlePhotoChange}
                    folder="student-avatars"
                    aspectRatio="square"
                    maxTargetKB={150}
                    label="Student Photo"
                  />
                </div>
                {isAccountVerified ? (
                  <span
                    title="Verified GECK Student"
                    className="pointer-events-none absolute -right-0.5 -top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-white ring-2 ring-card shadow-xs"
                  >
                    <BadgeCheck className="h-4 w-4" />
                  </span>
                ) : null}
              </div>

              <div className="space-y-1.5 min-w-0">
                <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-foreground break-words">
                  {profile.fullName}
                </h1>
                <p className="font-mono text-xs text-muted-foreground break-all">
                  {profile.rollNo} · {profile.regNo}
                </p>
                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <VerificationPill
                    verified={isAccountVerified}
                    label={isAccountVerified ? "Verified" : profile.verificationStatus || "Pending"}
                  />
                  <span className="inline-flex items-center rounded-full border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[10.5px] font-bold text-primary">
                    Sem {profile.currentSemester}
                  </span>
                  {profile.admissionType ? (
                    <span className="inline-flex items-center rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-[10.5px] font-semibold text-muted-foreground capitalize">
                      {profile.admissionType.replace(/_/g, " ").toLowerCase()}
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={openEditModal}
              className="min-h-11 sm:min-h-10 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-90 transition cursor-pointer shrink-0"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>Edit Profile</span>
            </button>
          </div>

          {/* 3-Cell Metadata Ribbon */}
          <div className="relative mt-6 grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-muted/40 py-3">
            <div className="flex flex-col items-center justify-center px-2 text-center min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Branch
              </span>
              <span className="mt-0.5 text-xs sm:text-sm font-bold text-foreground truncate max-w-full">
                {shortBranchName(profile.branch || profile.department)}
              </span>
            </div>
            <div className="flex flex-col items-center justify-center px-2 text-center min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                Batch
              </span>
              <span className="mt-0.5 text-xs sm:text-sm font-bold text-foreground font-mono">
                {profile.admissionYear || "—"}
              </span>
            </div>
            <div className="flex flex-col items-center justify-center px-2 text-center min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                House
              </span>
              <span className="mt-0.5 flex items-center justify-center gap-1.5 text-xs sm:text-sm font-bold text-foreground truncate max-w-full">
                {matchedHouse ? (
                  <>
                    <span className={`h-2 w-2 rounded-full shrink-0 ${matchedHouse.dotClass}`} />
                    <span className="uppercase">{matchedHouse.value}</span>
                  </>
                ) : (
                  <span className="text-muted-foreground font-medium">—</span>
                )}
              </span>
            </div>
          </div>
        </section>

        {/* Segmented Pill Tab Bar */}
        <nav
          aria-label="Profile sections"
          className="flex items-center gap-1 overflow-x-auto rounded-2xl border border-border bg-muted/50 p-1.5"
        >
          {tabs.map(({ key, label, icon: Icon, count }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`flex-1 min-w-[92px] inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-card text-foreground shadow-xs border border-border"
                    : "text-muted-foreground hover:text-foreground border border-transparent"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? "text-primary" : ""}`} />
                <span>{label}</span>
                {typeof count === "number" && count > 0 ? (
                  <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-mono font-bold text-primary">
                    {count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* CONTACT TAB */}
        {activeTab === "contact" ? (
          <section className="space-y-2.5">
            <p className="px-1 text-xs text-muted-foreground">
              Click any pencil icon to update your contact, residence, house, or address details.
            </p>
            <div className="overflow-hidden rounded-3xl border border-border bg-card divide-y divide-border shadow-xs">
              <ProfileRow
                icon={Phone}
                label="Contact Number"
                value={profile.phone}
                mono
                badge={
                  profile.phone ? (
                    <VerificationPill
                      verified={Boolean(profile.phoneVerified)}
                      label={profile.phoneVerified ? "Verified" : "Not verified"}
                    />
                  ) : undefined
                }
                onEdit={openEditModal}
                editLabel="Edit contact number"
              />
              <ProfileRow
                icon={Mail}
                label="Registered Email"
                value={profile.email}
                mono
                badge={
                  <VerificationPill
                    verified={profile.emailVerified !== false}
                    label={profile.emailVerified === false ? "Not verified" : "Verified"}
                  />
                }
                onEdit={() => setIsEmailModalOpen(true)}
                editLabel="Change email via OTP"
              />
              <ProfileRow
                icon={Home}
                label="Residence"
                value={residenceDisplay}
                badge={
                  profile.residenceType === "HOSTELLER" && profile.roomNumber ? (
                    <span className="rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold font-mono text-primary">
                      ROOM {profile.roomNumber}
                    </span>
                  ) : undefined
                }
                onEdit={openEditModal}
                editLabel="Edit residence details"
              />
              <ProfileRow
                icon={ShieldAlert}
                label="Campus House"
                value={matchedHouse ? matchedHouse.label : null}
                dotClass={matchedHouse?.dotClass}
                onEdit={openEditModal}
                editLabel="Edit campus house"
              />
              <ProfileRow
                icon={MapPin}
                label="Current Address"
                value={profile.currentAddress}
                onEdit={openEditModal}
                editLabel="Edit current address"
              />
              <ProfileRow
                icon={MapPin}
                label="Permanent Address"
                value={profile.permanentAddress}
                onEdit={openEditModal}
                editLabel="Edit permanent address"
              />
            </div>
          </section>
        ) : null}

        {/* HEALTH & GUARDIAN TAB */}
        {activeTab === "health" ? (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
              <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-destructive/10 text-destructive">
                    <HeartPulse className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-foreground">Medical & Emergency</h2>
                    <p className="text-[11px] text-muted-foreground">Urgent health information</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={openEditModal}
                  className="text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  Edit
                </button>
              </div>
              <div className="divide-y divide-border">
                <ProfileRow
                  icon={Activity}
                  label="Blood Group"
                  value={profile.bloodGroup && profile.bloodGroup !== "Unknown" ? profile.bloodGroup : null}
                  mono
                  onEdit={openEditModal}
                />
                <ProfileRow
                  icon={ShieldAlert}
                  label="Emergency SOS Contact"
                  value={profile.emergencyContact}
                  mono
                  onEdit={openEditModal}
                />
                <ProfileRow
                  icon={HeartPulse}
                  label="Medical Notes / Allergies"
                  value={profile.medicalIssues}
                  onEdit={openEditModal}
                />
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs flex flex-col">
              <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-primary/10 text-primary">
                    <Users className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-foreground">Guardian Contacts</h2>
                    <p className="text-[11px] text-muted-foreground">Primary parent or guardian</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={openEditModal}
                  className="text-xs font-bold text-primary hover:underline cursor-pointer"
                >
                  Edit
                </button>
              </div>
              <div className="divide-y divide-border flex-1">
                <ProfileRow
                  icon={Users}
                  label="Guardian / Parent Name"
                  value={profile.guardianName}
                  onEdit={openEditModal}
                />
                <ProfileRow
                  icon={Phone}
                  label="Guardian Phone"
                  value={profile.guardianPhone}
                  mono
                  onEdit={openEditModal}
                />
              </div>
              <div className="border-t border-border bg-muted/25 px-5 py-3.5 text-[11px] text-muted-foreground">
                For ambulance dispatch or campus security, call internal extension <strong className="text-foreground font-mono">101</strong>.
              </div>
            </div>
          </section>
        ) : null}

        {/* ACADEMIC TAB */}
        {activeTab === "academic" ? (
          <section className="space-y-5">
            <div className="overflow-hidden rounded-3xl border border-border bg-card divide-y divide-border shadow-xs">
              <ProfileRow icon={IdCard} label="Roll Number" value={profile.rollNo} mono readOnlyTag="Official" />
              <ProfileRow icon={IdCard} label="University Registration No." value={profile.regNo} mono readOnlyTag="Official" />
              <ProfileRow icon={GraduationCap} label="Department / Branch" value={profile.branch || profile.department} />
              <ProfileRow icon={Layers} label="Current Semester" value={`Semester ${profile.currentSemester}`} />
              <ProfileRow
                icon={Calendar}
                label="Academic Session"
                value={
                  profile.admissionYear
                    ? `${profile.admissionYear} Batch · ${profile.academicYear || ""}`.trim()
                    : profile.academicYear
                }
              />
              <ProfileRow
                icon={Users}
                label="Registered Gender"
                value={
                  profile.gender === "MALE"
                    ? "Male"
                    : profile.gender === "FEMALE"
                      ? "Female"
                      : profile.gender
                }
                readOnlyTag="Read only"
              />
              <ProfileRow
                icon={ShieldAlert}
                label="Campus House"
                value={matchedHouse ? matchedHouse.label : null}
                dotClass={matchedHouse?.dotClass}
                onEdit={openEditModal}
              />
            </div>

            <div className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs">
              <SemesterCorrectionCard
                department={profile.department}
                admissionYear={profile.admissionYear}
                academicYear={profile.academicYear}
                currentSemester={Number(profile.currentSemester) || 1}
                onProfileSync={() => {
                  void fetchProfileData();
                }}
              />
            </div>
          </section>
        ) : null}

        {/* GRIEVANCES TAB */}
        {activeTab === "grievances" ? (
          <section className="rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="p-2 rounded-xl bg-destructive/10 text-destructive shrink-0">
                  <AlertTriangle className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-foreground">Support & Grievances</h2>
                  <p className="text-[11px] text-muted-foreground">
                    Recent tickets lodged with college administration
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href="/student/grievances"
                  className="inline-flex items-center gap-1 min-h-9 rounded-xl border border-border bg-muted/40 px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-muted transition"
                >
                  <span>View All</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
                <Link
                  href="/student/grievances/new"
                  className="inline-flex items-center gap-1 min-h-9 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-90 transition"
                >
                  <Plus className="h-3 w-3" />
                  <span>File New</span>
                </Link>
              </div>
            </div>

            {recentComplaints.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-border bg-muted/15 p-8 text-center">
                <CheckCircle2 className="mx-auto mb-2 h-7 w-7 text-emerald-500" />
                <p className="text-sm font-bold text-foreground">No active grievances</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Your account has no unresolved support tickets.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {recentComplaints.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-border bg-background p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:border-primary/40 transition"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md text-[10px]">
                          {item.ticketNumber}
                        </span>
                        <span
                          className="text-[10px] text-muted-foreground font-mono flex items-center gap-1"
                          suppressHydrationWarning
                        >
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
                    className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                  >
                    <span>Open redressal tracking ledger ({totalComplaints})</span>
                    <ExternalLink className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            )}
          </section>
        ) : null}

        {/* SECURITY & DEVICES TAB */}
        {activeTab === "security" ? (
          <section className="space-y-5">
            <div className="overflow-hidden rounded-3xl border border-border bg-card divide-y divide-border shadow-xs">
              <ProfileRow
                icon={Mail}
                label="Email Address"
                value={profile.email}
                mono
                badge={
                  <VerificationPill
                    verified={profile.emailVerified !== false}
                    label={profile.emailVerified === false ? "Not verified" : "Verified"}
                  />
                }
                onEdit={() => setIsEmailModalOpen(true)}
                editLabel="Update email via OTP"
              />
              <ProfileRow
                icon={Phone}
                label="WhatsApp / Contact Number"
                value={profile.phone}
                mono
                badge={
                  profile.phone ? (
                    <VerificationPill
                      verified={Boolean(profile.phoneVerified)}
                      label={profile.phoneVerified ? "Verified" : "Not verified"}
                    />
                  ) : undefined
                }
                onEdit={openEditModal}
                editLabel="Update phone number"
              />
            </div>

            <ActiveDevicesCard redirectOnLogout="/student/login" />
          </section>
        ) : null}
      </div>

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90dvh] overflow-y-auto overscroll-contain">
            <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
              <div className="min-w-0">
                <h3 className="font-serif text-lg font-bold text-foreground">
                  Edit Student Profile
                </h3>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  Update contact, residence, campus house, guardian, and health details
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setIsEditing(false)}
                className="shrink-0 h-9 w-9 flex items-center justify-center rounded-full bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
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
                    className="w-full min-h-11 sm:min-h-10 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Blood Group</label>
                  <select
                    value={editForm.bloodGroup || "Unknown"}
                    onChange={(e) => setEditForm({ ...editForm, bloodGroup: e.target.value })}
                    className="w-full min-h-11 sm:min-h-10 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none cursor-pointer"
                  >
                    {["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-", "Unknown"].map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="border-t border-border pt-3">
                <HouseSelector
                  value={editForm.house}
                  onChange={(next) => setEditForm({ ...editForm, house: next })}
                  compact
                />
              </div>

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
                    className={`min-h-11 sm:min-h-10 py-2 px-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer ${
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
                    className={`min-h-11 sm:min-h-10 py-2 px-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer ${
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

              {editForm.residenceType === "HOSTELLER" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-muted/25 border border-border rounded-2xl">
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Hostel Block Name *</label>
                    <input
                      type="text"
                      required
                      value={editForm.hostelName || ""}
                      onChange={(e) => setEditForm({ ...editForm, hostelName: e.target.value })}
                      placeholder="e.g. Boys Hostel 1"
                      className="w-full min-h-11 sm:min-h-10 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="font-semibold text-muted-foreground">Room Number</label>
                    <input
                      type="text"
                      value={editForm.roomNumber || ""}
                      onChange={(e) => setEditForm({ ...editForm, roomNumber: e.target.value })}
                      placeholder="e.g. B-204"
                      className="w-full min-h-11 sm:min-h-10 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none font-mono"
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
                  className="w-full min-h-11 sm:min-h-10 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-muted-foreground">Permanent Family Address</label>
                <input
                  type="text"
                  value={editForm.permanentAddress || ""}
                  onChange={(e) => setEditForm({ ...editForm, permanentAddress: e.target.value })}
                  placeholder="Native hometown residential address"
                  className="w-full min-h-11 sm:min-h-10 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-border pt-3">
                <div className="space-y-1">
                  <label className="font-semibold text-muted-foreground">Guardian Name</label>
                  <input
                    type="text"
                    value={editForm.guardianName || ""}
                    onChange={(e) => setEditForm({ ...editForm, guardianName: e.target.value })}
                    className="w-full min-h-11 sm:min-h-10 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none"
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
                    className="w-full min-h-11 sm:min-h-10 rounded-xl border border-border bg-background px-3 py-2 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none font-mono"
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
                  className="w-full min-h-11 sm:min-h-10 rounded-xl border border-destructive/40 bg-destructive/5 px-3 py-2 text-base sm:text-xs text-foreground focus:border-destructive focus:outline-none font-mono"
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
                  className="min-h-11 sm:min-h-10 rounded-xl border border-border px-4 py-2 font-semibold text-muted-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editLoading}
                  className="min-h-11 sm:min-h-10 inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2 font-bold text-primary-foreground shadow-sm hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer"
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

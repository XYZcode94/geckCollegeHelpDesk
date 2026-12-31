"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCelebration } from "@/components/ui/CelebrationOverlay";
import BackToHome from "@/components/navigation/BackToHome";
import { ChangeEmailModal } from "@/components/profile/ChangeEmailModal";
import { ChangePhoneModal } from "@/components/profile/ChangePhoneModal";
import { ProfileSkeleton } from "@/components/profile/ProfileSkeleton";
import { SemesterCorrectionCard } from "@/components/student/SemesterCorrectionCard";
import { HouseSelector, HOUSE_OPTIONS } from "@/components/student/HouseSelector";
import { VerificationStatusBanner } from "@/components/profile/VerificationStatusBanner";
import ActiveDevicesCard from "@/components/ActiveDevicesCard";
import ImageUploader from "@/components/ImageUploader";
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Building,
  Calendar,
  CheckCircle2,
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
  Save,
  ShieldAlert,
  ShieldCheck,
  Users,
  X,
  XCircle,
} from "lucide-react";

type ProfileTab = "contact" | "health" | "academic" | "security";

type EditFieldKey =
  | "phone"
  | "residence"
  | "house"
  | "currentAddress"
  | "permanentAddress"
  | "pincode"
  | "guardianName"
  | "guardianPhone"
  | "bloodGroup"
  | "emergencyContact"
  | "medicalIssues";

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
  pincode?: string | null;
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
const PINCODE_REGEX = /^[1-9][0-9]{5}$/;
const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-", "Unknown"] as const;

const FIELD_META: Record<EditFieldKey, { title: string; subtitle: string }> = {
  phone: { title: "Contact Number", subtitle: "Update your 10-digit mobile number" },
  residence: { title: "Residence Details", subtitle: "Day Scholar or Hostel allotment" },
  house: { title: "Campus House", subtitle: "Optional inter-college competition house" },
  currentAddress: { title: "Current Address", subtitle: "Where you currently reside" },
  permanentAddress: { title: "Permanent Address", subtitle: "Your permanent home address" },
  pincode: { title: "Pincode", subtitle: "6-digit Indian postal PIN code" },
  guardianName: { title: "Guardian / Parent Name", subtitle: "Primary parent or guardian" },
  guardianPhone: { title: "Guardian Phone", subtitle: "10-digit mobile number" },
  bloodGroup: { title: "Blood Group", subtitle: "Select your blood group" },
  emergencyContact: { title: "Emergency SOS Contact", subtitle: "Priority urgent number" },
  medicalIssues: { title: "Medical Notes / Allergies", subtitle: "Optional health details" },
};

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
  onEdit?: () => void;
  editLabel?: string;
  dotClass?: string;
  readOnlyTag?: string;
}) {
  return (
    <div
      onClick={onEdit}
      role={onEdit ? "button" : undefined}
      tabIndex={onEdit ? 0 : undefined}
      onKeyDown={
        onEdit
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onEdit();
              }
            }
          : undefined
      }
      className={`flex items-center gap-3.5 px-4 sm:px-5 py-3.5 transition-colors ${
        onEdit ? "hover:bg-muted/40 cursor-pointer" : ""
      }`}
    >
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
        <span
          aria-label={editLabel || `Edit ${label}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-muted/50 text-primary transition-colors"
        >
          <Pencil className="h-3.5 w-3.5" />
        </span>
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

  const hasProfileRef = useRef(Boolean(profile));
  const [activeTab, setActiveTab] = useState<ProfileTab>("contact");
  const [isSyncing, setIsSyncing] = useState(!profile);
  const [pageError, setPageError] = useState<string | null>(null);

  // Single-field quick editor state (app-inspired)
  const [editingField, setEditingField] = useState<EditFieldKey | null>(null);
  const [draft, setDraft] = useState<Partial<StudentProfile>>({});
  const [saving, setSaving] = useState(false);
  const [fieldError, setFieldError] = useState<string | null>(null);

  // Email & Phone OTP verification modals
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);

  // Stable fetchCallback — does NOT depend on `profile`, fixing the infinite refetch loop!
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

      hasProfileRef.current = true;
      setProfile(data.student);
      localStorage.setItem("student_session", JSON.stringify(data.student));
    } catch (error: unknown) {
      if (!hasProfileRef.current) {
        setPageError(error instanceof Error ? error.message : "Failed to load profile.");
      }
    } finally {
      setIsSyncing(false);
    }
  }, [router]);

  useEffect(() => {
    void fetchProfileData();
  }, [fetchProfileData]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignore network failure during logout cleanup
    }
    localStorage.removeItem("student_session");
    router.replace("/student/login");
  };

  const handlePhotoChange = async (newImageUrl: string | null) => {
    setProfile((prev) => {
      if (!prev) return null;
      const next = { ...prev, profileImage: newImageUrl };
      try {
        localStorage.setItem("student_session", JSON.stringify(next));
        window.dispatchEvent(new Event("storage"));
      } catch {
        // Ignore storage error
      }
      return next;
    });

    try {
      const res = await fetch("/api/auth/student/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profileImage: newImageUrl }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.student) {
        setProfile(data.student);
        localStorage.setItem("student_session", JSON.stringify(data.student));
      }
    } catch {
      // Keep optimistic state if offline
    }
  };

  const handleEmailUpdated = (newEmail: string) => {
    setProfile((prev) => {
      if (!prev) return null;
      const next = { ...prev, email: newEmail, emailVerified: true };
      try {
        localStorage.setItem("student_session", JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  };

  const handlePhoneUpdated = (newPhone: string) => {
    setProfile((prev) => {
      if (!prev) return null;
      const next = { ...prev, phone: newPhone, phoneVerified: true };
      try {
        localStorage.setItem("student_session", JSON.stringify(next));
      } catch {
        // Ignore storage error
      }
      return next;
    });
    celebrate({
      level: "small",
      title: "Phone Verified!",
      message: "Your WhatsApp contact number has been verified and saved.",
    });
  };

  const openFieldEditor = (key: EditFieldKey) => {
    if (!profile) return;
    setFieldError(null);
    setDraft({
      phone: profile.phone ?? "",
      residenceType: profile.residenceType ?? "DAY_SCHOLAR",
      hostelName: profile.hostelName ?? "",
      roomNumber: profile.roomNumber ?? "",
      house: profile.house ?? null,
      currentAddress: profile.currentAddress ?? "",
      permanentAddress: profile.permanentAddress ?? "",
      pincode: profile.pincode ?? "",
      guardianName: profile.guardianName ?? "",
      guardianPhone: profile.guardianPhone ?? "",
      bloodGroup: profile.bloodGroup ?? "Unknown",
      emergencyContact: profile.emergencyContact ?? "",
      medicalIssues: profile.medicalIssues ?? "",
    });
    setEditingField(key);
  };

  const closeFieldEditor = () => {
    setEditingField(null);
    setFieldError(null);
  };

  const handleSaveField = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !editingField) return;
    setFieldError(null);

    const payload: Record<string, unknown> = {};

    switch (editingField) {
      case "phone": {
        const val = (draft.phone ?? "").trim();
        if (val && !PHONE_REGEX.test(val)) {
          setFieldError("Enter a valid 10–13 digit mobile number.");
          return;
        }
        payload.phone = val || null;
        break;
      }
      case "residence": {
        const type = draft.residenceType === "HOSTELLER" ? "HOSTELLER" : "DAY_SCHOLAR";
        const hostel = (draft.hostelName ?? "").trim();
        if (type === "HOSTELLER" && !hostel) {
          setFieldError("Hostel block name is required for hostellers.");
          return;
        }
        payload.residenceType = type;
        payload.hostelName = type === "HOSTELLER" ? hostel : null;
        payload.roomNumber = type === "HOSTELLER" ? (draft.roomNumber ?? "").trim() || null : null;
        break;
      }
      case "house":
        payload.house = draft.house || null;
        break;
      case "currentAddress":
        payload.currentAddress = (draft.currentAddress ?? "").trim() || null;
        break;
      case "permanentAddress":
        payload.permanentAddress = (draft.permanentAddress ?? "").trim() || null;
        break;
      case "pincode": {
        const val = (draft.pincode ?? "").trim();
        if (val && !PINCODE_REGEX.test(val)) {
          setFieldError("Enter a valid 6-digit Indian PIN code.");
          return;
        }
        payload.pincode = val || null;
        break;
      }
      case "guardianName":
        payload.guardianName = (draft.guardianName ?? "").trim() || null;
        break;
      case "guardianPhone": {
        const val = (draft.guardianPhone ?? "").trim();
        if (val && !PHONE_REGEX.test(val)) {
          setFieldError("Enter a valid 10–13 digit guardian phone number.");
          return;
        }
        payload.guardianPhone = val || null;
        break;
      }
      case "bloodGroup":
        payload.bloodGroup = (draft.bloodGroup ?? "").trim() || null;
        break;
      case "emergencyContact": {
        const val = (draft.emergencyContact ?? "").trim();
        if (!val || !PHONE_REGEX.test(val)) {
          setFieldError("Enter a valid 10–13 digit emergency contact number.");
          return;
        }
        payload.emergencyContact = val;
        break;
      }
      case "medicalIssues":
        payload.medicalIssues = (draft.medicalIssues ?? "").trim() || null;
        break;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/auth/student/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save change.");
      }

      hasProfileRef.current = true;
      setProfile(data.student);
      localStorage.setItem("student_session", JSON.stringify(data.student));
      closeFieldEditor();
      celebrate({
        level: "small",
        title: "Saved!",
        message: `${FIELD_META[editingField].title} updated successfully.`,
      });
    } catch (err: unknown) {
      setFieldError(err instanceof Error ? err.message : "Failed to save change.");
    } finally {
      setSaving(false);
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

  const showActionBanner =
    profile.verificationStatus === "PENDING" ||
    profile.verificationStatus === "NEEDS_CORRECTION";

  const tabs: { key: ProfileTab; label: string; icon: typeof Home }[] = [
    { key: "contact", label: "Contact", icon: Home },
    { key: "health", label: "Health", icon: HeartPulse },
    { key: "academic", label: "Academic", icon: GraduationCap },
    { key: "security", label: "Security", icon: ShieldCheck },
  ];

  const activeMeta = editingField ? FIELD_META[editingField] : null;

  return (
    <div className="min-h-screen bg-background pb-20 text-foreground transition-colors duration-200">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pt-6 space-y-5">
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

        {/* Only show VerificationStatusBanner when action is needed (PENDING / NEEDS_CORRECTION) */}
        {showActionBanner ? (
          <VerificationStatusBanner
            accountType="STUDENT"
            profile={profile}
            onUpdated={(updated) => {
              setProfile(updated as StudentProfile);
              localStorage.setItem("student_session", JSON.stringify(updated));
            }}
          />
        ) : null}

        {/* Flagship Hero Identity Card */}
        <section className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 sm:p-7 shadow-sm">
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />

          <div className="relative flex flex-col min-[460px]:flex-row min-[460px]:items-center gap-4 sm:gap-5">
            {/* Sleek True-Circle Avatar Uploader */}
            <div className="relative shrink-0 self-start min-[460px]:self-center">
              <div className="rounded-full p-1 ring-2 ring-primary/30 bg-background">
                <ImageUploader
                  currentImageUrl={profile.profileImage}
                  onImageChange={handlePhotoChange}
                  folder="student-avatars"
                  aspectRatio="circle"
                  maxTargetKB={150}
                  label="Photo"
                />
              </div>
              {isAccountVerified ? (
                <span
                  title="Verified Student"
                  className="pointer-events-none absolute -right-0.5 -top-0.5 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-sky-500 text-white ring-2 ring-card shadow-sm"
                >
                  <BadgeCheck className="h-4 w-4" />
                </span>
              ) : null}
            </div>

            <div className="space-y-1.5 min-w-0 flex-1">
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

        {/* Clean 4-Tab Segmented Switcher (NO Grievances clutter!) */}
        <nav
          aria-label="Profile sections"
          className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl border border-border bg-muted/50 p-1.5"
        >
          {tabs.map(({ key, label, icon: Icon }) => {
            const active = activeTab === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? "bg-card text-foreground shadow-xs border border-border"
                    : "text-muted-foreground hover:text-foreground border border-transparent"
                }`}
              >
                <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? "text-primary" : ""}`} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* CONTACT TAB */}
        {activeTab === "contact" ? (
          <section className="space-y-2">
            <p className="px-1 text-xs text-muted-foreground">
              Click any row to edit just that detail and save immediately.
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
                onEdit={() => setIsPhoneModalOpen(true)}
                editLabel="Verify or change phone via WhatsApp OTP"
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
                onEdit={() => openFieldEditor("residence")}
              />
              <ProfileRow
                icon={ShieldAlert}
                label="Campus House"
                value={matchedHouse ? matchedHouse.label : null}
                dotClass={matchedHouse?.dotClass}
                onEdit={() => openFieldEditor("house")}
              />
              <ProfileRow
                icon={MapPin}
                label="Current Address"
                value={profile.currentAddress}
                onEdit={() => openFieldEditor("currentAddress")}
              />
              <ProfileRow
                icon={MapPin}
                label="Permanent Address"
                value={profile.permanentAddress}
                onEdit={() => openFieldEditor("permanentAddress")}
              />
              <ProfileRow
                icon={MapPin}
                label="Pincode"
                value={profile.pincode}
                mono
                onEdit={() => openFieldEditor("pincode")}
              />
            </div>
          </section>
        ) : null}

        {/* HEALTH & GUARDIAN TAB */}
        {activeTab === "health" ? (
          <section className="space-y-2">
            <p className="px-1 text-xs text-muted-foreground">
              Click any row to update your guardian or emergency health record.
            </p>
            <div className="overflow-hidden rounded-3xl border border-border bg-card divide-y divide-border shadow-xs">
              <ProfileRow
                icon={Users}
                label="Guardian / Parent Name"
                value={profile.guardianName}
                onEdit={() => openFieldEditor("guardianName")}
              />
              <ProfileRow
                icon={Phone}
                label="Guardian Phone"
                value={profile.guardianPhone}
                mono
                onEdit={() => openFieldEditor("guardianPhone")}
              />
              <ProfileRow
                icon={ShieldAlert}
                label="Emergency SOS Contact"
                value={profile.emergencyContact}
                mono
                onEdit={() => openFieldEditor("emergencyContact")}
              />
              <ProfileRow
                icon={Activity}
                label="Blood Group"
                value={profile.bloodGroup && profile.bloodGroup !== "Unknown" ? profile.bloodGroup : null}
                mono
                onEdit={() => openFieldEditor("bloodGroup")}
              />
              <ProfileRow
                icon={HeartPulse}
                label="Medical Notes / Allergies"
                value={profile.medicalIssues}
                onEdit={() => openFieldEditor("medicalIssues")}
              />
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
                onEdit={() => openFieldEditor("house")}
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
                onEdit={() => setIsPhoneModalOpen(true)}
                editLabel="Verify or change phone via WhatsApp OTP"
              />
            </div>

            <ActiveDevicesCard
              redirectOnLogout="/student/login"
              limit={3}
              viewAllHref="/student/devices"
            />
          </section>
        ) : null}
      </div>

      {/* Focused Single-Field Quick Edit Modal (app-inspired!) */}
      {editingField && activeMeta ? (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 animate-in fade-in duration-150"
          onClick={closeFieldEditor}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl border border-border bg-card p-5 sm:p-6 shadow-2xl space-y-4"
          >
            <div className="mx-auto h-1 w-10 rounded-full bg-border sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-serif text-lg font-bold text-foreground">
                  {activeMeta.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">{activeMeta.subtitle}</p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={closeFieldEditor}
                className="shrink-0 h-8 w-8 flex items-center justify-center rounded-full bg-muted/60 text-muted-foreground hover:bg-muted hover:text-foreground transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {fieldError ? (
              <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{fieldError}</span>
              </div>
            ) : null}

            <form onSubmit={handleSaveField} className="space-y-4">
              {editingField === "phone" && (
                <input
                  type="tel"
                  autoFocus
                  value={draft.phone ?? ""}
                  onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full min-h-11 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none font-mono"
                />
              )}

              {editingField === "residence" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({ ...draft, residenceType: "DAY_SCHOLAR", hostelName: "", roomNumber: "" })
                      }
                      className={`min-h-10 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        draft.residenceType !== "HOSTELLER"
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-muted-foreground border-border hover:text-foreground"
                      }`}
                    >
                      <Home className="h-3.5 w-3.5" />
                      <span>Day Scholar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          residenceType: "HOSTELLER",
                          hostelName:
                            draft.hostelName ||
                            (profile.gender === "FEMALE" ? "Girls Hostel" : "Boys Hostel"),
                        })
                      }
                      className={`min-h-10 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                        draft.residenceType === "HOSTELLER"
                          ? "bg-primary text-primary-foreground border-primary"
                          : "bg-background text-muted-foreground border-border hover:text-foreground"
                      }`}
                    >
                      <Building className="h-3.5 w-3.5" />
                      <span>Hosteller</span>
                    </button>
                  </div>

                  {draft.residenceType === "HOSTELLER" && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={draft.hostelName ?? ""}
                        onChange={(e) => setDraft({ ...draft, hostelName: e.target.value })}
                        placeholder="Hostel block (e.g. Boys Hostel 1)"
                        className="w-full min-h-11 rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                      />
                      <input
                        type="text"
                        value={draft.roomNumber ?? ""}
                        onChange={(e) => setDraft({ ...draft, roomNumber: e.target.value })}
                        placeholder="Room No. (e.g. 203)"
                        className="w-full min-h-11 rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none font-mono"
                      />
                    </div>
                  )}
                </div>
              )}

              {editingField === "house" && (
                <HouseSelector
                  value={draft.house}
                  onChange={(next) => setDraft({ ...draft, house: next })}
                  compact
                />
              )}

              {editingField === "currentAddress" && (
                <textarea
                  rows={3}
                  autoFocus
                  value={draft.currentAddress ?? ""}
                  onChange={(e) => setDraft({ ...draft, currentAddress: e.target.value })}
                  placeholder="Street, locality, city"
                  className="w-full rounded-xl border border-border bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none resize-none"
                />
              )}

              {editingField === "permanentAddress" && (
                <textarea
                  rows={3}
                  autoFocus
                  value={draft.permanentAddress ?? ""}
                  onChange={(e) => setDraft({ ...draft, permanentAddress: e.target.value })}
                  placeholder="Permanent home address"
                  className="w-full rounded-xl border border-border bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none resize-none"
                />
              )}

              {editingField === "pincode" && (
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoFocus
                  value={draft.pincode ?? ""}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      pincode: e.target.value.replace(/[^0-9]/g, "").slice(0, 6),
                    })
                  }
                  placeholder="e.g. 855107"
                  className="w-full min-h-11 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none font-mono"
                />
              )}

              {editingField === "guardianName" && (
                <input
                  type="text"
                  autoFocus
                  value={draft.guardianName ?? ""}
                  onChange={(e) => setDraft({ ...draft, guardianName: e.target.value })}
                  placeholder="Full name"
                  className="w-full min-h-11 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none"
                />
              )}

              {editingField === "guardianPhone" && (
                <input
                  type="tel"
                  autoFocus
                  value={draft.guardianPhone ?? ""}
                  onChange={(e) => setDraft({ ...draft, guardianPhone: e.target.value })}
                  placeholder="10-digit mobile number"
                  className="w-full min-h-11 rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:outline-none font-mono"
                />
              )}

              {editingField === "emergencyContact" && (
                <input
                  type="tel"
                  autoFocus
                  value={draft.emergencyContact ?? ""}
                  onChange={(e) => setDraft({ ...draft, emergencyContact: e.target.value })}
                  placeholder="Priority emergency number"
                  className="w-full min-h-11 rounded-xl border border-destructive/40 bg-destructive/5 px-3.5 py-2.5 text-sm text-foreground focus:border-destructive focus:outline-none font-mono"
                />
              )}

              {editingField === "bloodGroup" && (
                <div className="grid grid-cols-3 gap-2">
                  {BLOOD_GROUPS.map((bg) => {
                    const selected = draft.bloodGroup === bg;
                    return (
                      <button
                        key={bg}
                        type="button"
                        onClick={() => setDraft({ ...draft, bloodGroup: bg })}
                        className={`min-h-10 rounded-xl border font-mono text-xs font-bold transition cursor-pointer ${
                          selected
                            ? "border-destructive bg-destructive/15 text-destructive"
                            : "border-border bg-muted/40 text-foreground hover:bg-muted"
                        }`}
                      >
                        {bg}
                      </button>
                    );
                  })}
                </div>
              )}

              {editingField === "medicalIssues" && (
                <textarea
                  rows={3}
                  autoFocus
                  value={draft.medicalIssues ?? ""}
                  onChange={(e) => setDraft({ ...draft, medicalIssues: e.target.value })}
                  placeholder="Optional allergies, asthma, medications..."
                  className="w-full rounded-xl border border-border bg-background p-3 text-sm text-foreground focus:border-primary focus:outline-none resize-none"
                />
              )}

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeFieldEditor}
                  className="flex-1 min-h-10 rounded-xl border border-border px-4 text-xs font-semibold text-muted-foreground hover:bg-muted transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 min-h-10 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
                >
                  {saving ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  <span>Save Change</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      <ChangeEmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        currentEmail={profile.email}
        onEmailUpdated={handleEmailUpdated}
      />

      <ChangePhoneModal
        isOpen={isPhoneModalOpen}
        onClose={() => setIsPhoneModalOpen(false)}
        currentPhone={profile.phone}
        isCurrentlyVerified={Boolean(profile.phoneVerified)}
        onPhoneUpdated={handlePhoneUpdated}
      />
    </div>
  );
}

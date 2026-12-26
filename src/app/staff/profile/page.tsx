"use client";

import React, { useState, useEffect } from "react";
import ImageUploader from "@/components/ImageUploader";
import { VerificationStatusBanner } from "@/components/profile/VerificationStatusBanner";
import ActiveDevicesCard from "@/components/ActiveDevicesCard";
import {
  Phone,
  Plus,
  Pencil,
  Save,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Building2,
  UserCheck,
  Shield,
  KeyRound,
  Eye,
  EyeOff,
  Briefcase,
  Mail,
  Calendar,
  Sparkles,
} from "lucide-react";

interface StaffProfile {
  id: string;
  fullName: string;
  email: string;
  employeeId: string;
  department: string;
  designation: string;
  role: string;
  phone: string | null;
  avatarUrl: string | null;
  employmentType: string;
  dateOfJoining?: string;
  joiningDate?: string;
  verificationStatus?: "PENDING" | "APPROVED" | "NEEDS_CORRECTION";
  verificationNote?: string | null;
  verificationFlaggedFields?: string[];
  verifiedByName?: string | null;
  verifiedAt?: string | null;
}

export default function StaffProfilePage() {
  const [staff, setStaff] = useState<StaffProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Phone state
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const [phoneInput, setPhoneInput] = useState("");
  const [savingPhone, setSavingPhone] = useState(false);

  // Photo state
  const [savingPhoto, setSavingPhoto] = useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // Notification Banner
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const showNotification = (type: "success" | "error", text: string) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 4500);
  };

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await fetch("/api/staff/profile");
        const data = await res.json();
        const profileData = data.staff || data.profile || data.data;
        if (data.success && profileData) {
          setStaff(profileData);
          setPhoneInput(profileData.phone || "");
        }
      } catch {
        showNotification("error", "Failed to retrieve employee profile data.");
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
  }, []);

  // 1. Photo Upload
  const handlePhotoUpload = async (newImageUrl: string | null) => {
    if (!staff) return;
    setSavingPhoto(true);

    try {
      const res = await fetch("/api/staff/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl: newImageUrl }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Could not persist profile image.");
      }

      setStaff((prev) => (prev ? { ...prev, avatarUrl: newImageUrl } : null));
      showNotification(
        "success",
        newImageUrl ? "Profile picture updated successfully." : "Profile image removed."
      );
    } catch (err: unknown) {
      showNotification(
        "error",
        err instanceof Error ? err.message : "Image upload failed."
      );
    } finally {
      setSavingPhoto(false);
    }
  };

  // 2. Phone Save
  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staff) return;

    const cleanNumber = phoneInput.trim();
    const phoneRegex = /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/;
    if (!phoneRegex.test(cleanNumber.replace(/\s+/g, ""))) {
      showNotification("error", "Please provide a valid contact number (10+ digits).");
      return;
    }

    setSavingPhone(true);
    try {
      const res = await fetch("/api/staff/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleanNumber }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update phone number.");
      }

      setStaff((prev) => (prev ? { ...prev, phone: cleanNumber } : null));
      setIsEditingPhone(false);
      showNotification("success", "Official contact number updated.");
    } catch (err: unknown) {
      showNotification("error", err instanceof Error ? err.message : "Save failed.");
    } finally {
      setSavingPhone(false);
    }
  };

  // 3. Password Rotation
  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showNotification("error", "New passwords do not match.");
      return;
    }

    setSavingPassword(true);
    try {
      const res = await fetch("/api/staff/set-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to change password.");
      }

      showNotification("success", "Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      showNotification("error", err instanceof Error ? err.message : "Failed to change password.");
    } finally {
      setSavingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-7 w-7 animate-spin text-primary" />
          <span className="text-xs font-mono text-muted-foreground">LOADING_CREDENTIALS...</span>
        </div>
      </div>
    );
  }

  if (!staff) {
    return (
      <div className="p-8 text-center text-sm font-semibold text-destructive">
        Unable to load employee profile.
      </div>
    );
  }

  const rawJoining = staff.dateOfJoining || staff.joiningDate;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16 pt-2 text-foreground">
      {/* Dynamic Feedback Banner */}
      {banner && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl p-4 text-xs font-semibold shadow-xs border transition-all ${
            banner.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
              : "bg-destructive/10 border-destructive/20 text-destructive"
          }`}
        >
          {banner.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{banner.text}</span>
        </div>
      )}

      {/* Account Verification Status Banner */}
      <VerificationStatusBanner
        accountType="STAFF"
        profile={staff}
        onUpdated={(updated) => setStaff(updated as StaffProfile)}
      />

      {/* Top Institutional ID Card */}
      <div className="relative overflow-hidden rounded-3xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-xs">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />

        <div className="relative flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6">
          {/* Avatar / Photo Uploader Frame */}
          <div className="relative group shrink-0">
            <div className="shrink-0 flex items-center justify-center">
              <ImageUploader
                currentImageUrl={staff.avatarUrl}
                onImageChange={handlePhotoUpload}
                folder="staff-avatars"
                aspectRatio="square"
                maxTargetKB={150}
                label="Staff Photo"
              />
            </div>
            {savingPhoto && (
              <div className="absolute inset-0 rounded-full bg-background/80 backdrop-blur-xs flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            )}
          </div>

          {/* Profile Identity Details */}
          <div className="flex-1 text-center sm:text-left space-y-2 min-w-0 w-full">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground break-words">
                {staff.fullName}
              </h1>
              <span className="rounded-xl border border-primary/20 bg-primary/10 px-2.5 py-0.5 text-[11px] font-mono font-bold text-primary">
                {staff.role}
              </span>
              <span className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                ACTIVE
              </span>
            </div>

            <p className="text-xs sm:text-sm font-medium text-muted-foreground">
              {staff.designation} • <strong className="text-foreground">{staff.department}</strong>
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3 sm:gap-4 text-xs font-mono text-muted-foreground">
              <div className="flex items-center gap-1.5 bg-muted/40 px-2.5 py-1 rounded-lg border border-border">
                <UserCheck className="h-3.5 w-3.5 text-primary" />
                <span>{staff.employeeId}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-muted/40 px-2.5 py-1 rounded-lg border border-border max-w-full min-w-0">
                <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
                <span className="truncate">{staff.email}</span>
              </div>
              <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-sans text-[11px] font-semibold">
                <Shield className="h-3.5 w-3.5" />
                <span>Institutional Master Verified</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Operational Grid Layout (7 : 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Master Record & Contact Info */}
        <div className="lg:col-span-7 space-y-6">
          {/* Institutional Master Record */}
          <div className="rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <div className="p-1.5 rounded-xl bg-primary/10 text-primary">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground">Institutional Master Record</h3>
                <p className="text-[11px] text-muted-foreground">Official employment record governed by registry</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-2xl border border-border bg-muted/20 p-3.5 space-y-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Employee ID</span>
                <div className="font-mono text-xs font-bold text-foreground">{staff.employeeId}</div>
              </div>

              <div className="rounded-2xl border border-border bg-muted/20 p-3.5 space-y-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Official Email</span>
                <div className="font-mono text-xs text-foreground truncate">{staff.email}</div>
              </div>

              <div className="rounded-2xl border border-border bg-muted/20 p-3.5 space-y-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Employment Status</span>
                <div className="font-semibold text-foreground flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5 text-primary" />
                  <span>{staff.employmentType || "PERMANENT"}</span>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-muted/20 p-3.5 space-y-1">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Date of Joining</span>
                <div
                  className="font-semibold text-foreground flex items-center gap-1.5"
                  suppressHydrationWarning
                >
                  <Calendar className="h-3.5 w-3.5 text-primary" />
                  <span>
                    {rawJoining
                      ? new Date(rawJoining).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : "Verified Roster"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact Information (Self-Service) */}
          <div className="rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-xl bg-primary/10 text-primary">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Contact Information (Self-Service)</h3>
                  <p className="text-[11px] text-muted-foreground">Primary mobile dispatch number for urgent notifications</p>
                </div>
              </div>

              {staff.phone ? (
                <span className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  Configured
                </span>
              ) : (
                <span className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                  Not Configured
                </span>
              )}
            </div>

            {staff.phone && !isEditingPhone && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-border bg-muted/20 p-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Primary Mobile Number</span>
                  <div className="font-mono text-sm font-bold text-foreground tracking-wider">{staff.phone}</div>
                </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPhoneInput(staff.phone || "");
                      setIsEditingPhone(true);
                    }}
                    className="w-full sm:w-auto min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold hover:bg-muted text-foreground transition-all cursor-pointer shadow-xs"
                  >
                    <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
                    <span>Update Number</span>
                  </button>
                </div>
              )}

              {!staff.phone && !isEditingPhone && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-muted/10 p-4">
                  <div className="space-y-0.5">
                    <p className="text-xs font-semibold text-foreground">No official contact number configured</p>
                    <p className="text-[11px] text-muted-foreground">Add a phone number so campus security and operations can contact you.</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setPhoneInput("");
                      setIsEditingPhone(true);
                    }}
                    className="w-full sm:w-auto min-h-11 sm:min-h-9 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 transition-all cursor-pointer shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Contact Number</span>
                  </button>
                </div>
              )}

              {isEditingPhone && (
                <form onSubmit={handlePhoneSubmit} className="space-y-3 pt-1">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-muted-foreground">Mobile Contact Number</label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      required
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      placeholder="+91 9876543210"
                      className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3.5 py-2 text-base sm:text-xs font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPhoneInput(staff.phone || "");
                        setIsEditingPhone(false);
                      }}
                      disabled={savingPhone}
                      className="min-h-11 sm:min-h-9 inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5 text-muted-foreground" />
                      <span>Cancel</span>
                    </button>

                    <button
                      type="submit"
                      disabled={savingPhone}
                      className="min-h-11 sm:min-h-9 inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer"
                    >
                    {savingPhone ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                    <span>{staff.phone ? "Save Changes" : "Save Number"}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right Column: Security Credentials */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-border bg-card p-4 sm:p-6 shadow-xs space-y-5">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <div className="p-1.5 rounded-xl bg-primary/10 text-primary">
                <KeyRound className="h-4 w-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground">Update Account Password</h3>
                <p className="text-[11px] text-muted-foreground">Rotate credentials to safeguard administrative tools</p>
              </div>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs">
              {/* Current Password */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-muted-foreground">Current Password *</label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Enter current password"
                    className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3.5 py-2 pr-11 text-base sm:text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                  />
                  <button
                    type="button"
                    aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showCurrentPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-muted-foreground">New Password *</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min. 8 chars, 1 uppercase, 1 symbol"
                    className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3.5 py-2 pr-11 text-base sm:text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                  />
                  <button
                    type="button"
                    aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showNewPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-muted-foreground">Confirm New Password *</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full min-h-11 sm:min-h-9 rounded-xl border border-border bg-background px-3.5 py-2 pr-11 text-base sm:text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
                  />
                  <button
                    type="button"
                    aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 w-9 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              {/* Password Requirement Rules */}
              <div className="rounded-2xl border border-border bg-muted/20 p-3 space-y-1 text-[11px] text-muted-foreground font-mono">
                <div className="font-sans font-bold text-foreground text-[10px] uppercase pb-0.5">Policy Requirements</div>
                <div className="flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-primary shrink-0" />
                  <span>8+ characters with mixed case</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Sparkles className="h-3 w-3 text-primary shrink-0" />
                  <span>At least 1 number & 1 special character</span>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="w-full min-h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 disabled:opacity-50 transition-all cursor-pointer"
              >
                {savingPassword ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Updating Credentials...</span>
                  </>
                ) : (
                  <span>Update Password</span>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      <ActiveDevicesCard redirectOnLogout="/staff/login" />
    </div>
  );
}
"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Edit3,
  Loader2,
  Lock,
  Save,
  ShieldCheck,
  X,
} from "lucide-react";

export type VerificationStatus = "PENDING" | "NEEDS_CORRECTION" | "APPROVED";

const STUDENT_FIELD_LABELS: Record<string, string> = {
  fullName: "Full Name",
  regNo: "Registration No.",
  rollNo: "Roll No.",
  email: "Email Address",
  phone: "Phone Number",
  gender: "Gender",
  department: "Department",
  admissionType: "Admission Type",
  admissionYear: "Admission Year",
  currentSemester: "Semester",
  residenceType: "Residence Type",
  hostelName: "Hostel Name",
  roomNumber: "Room Number",
};

const STAFF_FIELD_LABELS: Record<string, string> = {
  fullName: "Full Name",
  employeeId: "Employee ID",
  department: "Department",
  designation: "Designation",
  phone: "Phone Number",
  employmentType: "Employment Type",
};

const DEFAULT_DEPARTMENTS = [
  "Computer Science & Engineering",
  "Computer Science & Engineering (AI & Machine Learning)",
  "Civil Engineering",
  "Mechanical Engineering",
  "Electrical Engineering",
  "Electronics & Communication Engineering",
  "Basic Sciences & Humanities",
];

interface VerificationStatusBannerProps {
  accountType: "STUDENT" | "STAFF";
  profile: Record<string, any>;
  onUpdated?: (updated: Record<string, any>) => void;
}

export function VerificationStatusBanner({
  accountType,
  profile,
  onUpdated,
}: VerificationStatusBannerProps) {
  const status: VerificationStatus =
    profile.verificationStatus === "APPROVED"
      ? "APPROVED"
      : profile.verificationStatus === "NEEDS_CORRECTION"
        ? "NEEDS_CORRECTION"
        : "PENDING";

  const note: string | null = profile.verificationNote || null;
  const flaggedFields: string[] = Array.isArray(profile.verificationFlaggedFields)
    ? profile.verificationFlaggedFields
    : [];
  const verifiedByName: string | null = profile.verifiedByName || null;

  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});

  const fieldLabels =
    accountType === "STUDENT" ? STUDENT_FIELD_LABELS : STAFF_FIELD_LABELS;

  const openEditModal = () => {
    setError(null);
    setSuccessMsg(null);
    if (accountType === "STUDENT") {
      setForm({
        fullName: profile.fullName || "",
        regNo: profile.regNo || "",
        rollNo: profile.rollNo || "",
        phone: profile.phone || "",
        gender: profile.gender || "MALE",
        department: profile.department || "",
        admissionType: profile.admissionType || "REGULAR",
        admissionYear: profile.admissionYear || new Date().getFullYear(),
        currentSemester: profile.currentSemester || 1,
        residenceType: profile.residenceType || "DAY_SCHOLAR",
        hostelName: profile.hostelName || "",
        roomNumber: profile.roomNumber || "",
      });
    } else {
      setForm({
        fullName: profile.fullName || "",
        employeeId: profile.employeeId || "",
        department: profile.department || "",
        designation: profile.designation || "",
        phone: profile.phone || "",
        employmentType: profile.employmentType || "PERMANENT",
      });
    }
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccessMsg(null);
    try {
      const endpoint =
        accountType === "STUDENT"
          ? "/api/student/verification"
          : "/api/staff/verification";
      const res = await fetch(endpoint, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Unable to resubmit details.");
      }
      setSuccessMsg(data.message || "Details updated and resubmitted.");
      const updatedRecord = data.student || data.staff;
      if (updatedRecord && onUpdated) {
        onUpdated({ ...profile, ...updatedRecord });
      }
      window.setTimeout(() => setOpen(false), 600);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const isFlagged = (key: string) => flaggedFields.includes(key);

  if (status === "APPROVED") {
    return (
      <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">
              Verified &amp; Approved Account
            </p>
            <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80 truncate">
              Official details are verified{verifiedByName ? ` by ${verifiedByName}` : ""} and locked.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
          <Lock className="h-3 w-3" />
          Locked
        </span>
      </div>
    );
  }

  const isNeedsCorrection = status === "NEEDS_CORRECTION";

  return (
    <>
      <div
        className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
          isNeedsCorrection
            ? "border-rose-500/35 bg-rose-500/8"
            : "border-amber-500/35 bg-amber-500/8"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`h-9 w-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                isNeedsCorrection
                  ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                  : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
              }`}
            >
              {isNeedsCorrection ? (
                <AlertTriangle className="h-5 w-5" />
              ) : (
                <Clock className="h-5 w-5" />
              )}
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  className={`text-sm font-black ${
                    isNeedsCorrection
                      ? "text-rose-800 dark:text-rose-200"
                      : "text-amber-800 dark:text-amber-200"
                  }`}
                >
                  {isNeedsCorrection
                    ? "Action Required: Fix Your Official Details"
                    : "Account Pending Verification"}
                </h3>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                    isNeedsCorrection
                      ? "bg-rose-600 text-white"
                      : "bg-amber-500/20 text-amber-800 dark:text-amber-200"
                  }`}
                >
                  {isNeedsCorrection ? "Needs Correction" : "Pending"}
                </span>
              </div>
              <p className="text-xs text-foreground/80 leading-relaxed">
                {isNeedsCorrection
                  ? "The Webmaster or assigned staff found an issue in your registration details. Please update the flagged fields and resubmit for approval."
                  : accountType === "STUDENT"
                    ? "Your account is awaiting verification by the Webmaster or assigned staff. You can review or edit your official details below. Grievance submission unlocks once approved."
                    : "Your staff account is awaiting verification by the Webmaster. You can review or edit your official details below."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openEditModal}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold shrink-0 transition cursor-pointer ${
              isNeedsCorrection
                ? "bg-rose-600 hover:bg-rose-700 text-white"
                : "bg-primary hover:opacity-90 text-primary-foreground"
            }`}
          >
            <Edit3 className="h-3.5 w-3.5" />
            <span>{isNeedsCorrection ? "Edit & Resubmit" : "Edit Official Details"}</span>
          </button>
        </div>

        {(note || flaggedFields.length > 0) && (
          <div className="rounded-xl border border-border bg-card/80 p-3 space-y-2">
            {note && (
              <p className="text-xs text-foreground">
                <span className="font-bold text-rose-600 dark:text-rose-400">
                  Reviewer Note:
                </span>{" "}
                {note}
              </p>
            )}
            {flaggedFields.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mr-1">
                  Check fields:
                </span>
                {flaggedFields.map((key) => (
                  <span
                    key={key}
                    className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-[10px] font-bold text-rose-700 dark:text-rose-300"
                  >
                    {fieldLabels[key] || key}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Edit & Resubmit Modal */}
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-4 border-b border-border bg-card">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <h2 className="text-base font-black text-foreground">
                  Edit Official Details &amp; Resubmit
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              {note && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
                  <strong>Staff Note:</strong> {note}
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
                  {error}
                </div>
              )}

              {successMsg && (
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {successMsg}
                </div>
              )}

              {accountType === "STUDENT" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <FieldInput
                    label="Full Name"
                    flagged={isFlagged("fullName")}
                    value={form.fullName}
                    onChange={(v) => setForm({ ...form, fullName: v })}
                    required
                  />
                  <FieldInput
                    label="Registration No."
                    flagged={isFlagged("regNo")}
                    value={form.regNo}
                    onChange={(v) => setForm({ ...form, regNo: v })}
                    required
                  />
                  <FieldInput
                    label="Roll No."
                    flagged={isFlagged("rollNo")}
                    value={form.rollNo}
                    onChange={(v) => setForm({ ...form, rollNo: v })}
                    required
                  />
                  <FieldInput
                    label="Phone Number"
                    flagged={isFlagged("phone")}
                    value={form.phone}
                    onChange={(v) => setForm({ ...form, phone: v })}
                  />
                  <FieldSelect
                    label="Gender"
                    flagged={isFlagged("gender")}
                    value={form.gender}
                    onChange={(v) => setForm({ ...form, gender: v })}
                    options={[
                      { value: "MALE", label: "Male" },
                      { value: "FEMALE", label: "Female" },
                    ]}
                  />
                  <FieldSelect
                    label="Admission Type"
                    flagged={isFlagged("admissionType")}
                    value={form.admissionType}
                    onChange={(v) => setForm({ ...form, admissionType: v })}
                    options={[
                      { value: "REGULAR", label: "Regular" },
                      { value: "LATERAL_ENTRY", label: "Lateral Entry" },
                    ]}
                  />
                  <div className="sm:col-span-2">
                    <FieldSelect
                      label="Department"
                      flagged={isFlagged("department")}
                      value={form.department}
                      onChange={(v) => setForm({ ...form, department: v })}
                      options={[
                        ...(!DEFAULT_DEPARTMENTS.includes(form.department) && form.department
                          ? [{ value: form.department, label: form.department }]
                          : []),
                        ...DEFAULT_DEPARTMENTS.map((d) => ({ value: d, label: d })),
                      ]}
                    />
                  </div>
                  <FieldInput
                    label="Admission Year"
                    type="number"
                    flagged={isFlagged("admissionYear")}
                    value={String(form.admissionYear)}
                    onChange={(v) => setForm({ ...form, admissionYear: Number(v) })}
                    required
                  />
                  <FieldSelect
                    label="Current Semester"
                    flagged={isFlagged("currentSemester")}
                    value={String(form.currentSemester)}
                    onChange={(v) => setForm({ ...form, currentSemester: Number(v) })}
                    options={[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
                      value: String(n),
                      label: `Semester ${n}`,
                    }))}
                  />
                  <FieldSelect
                    label="Residence Type"
                    flagged={isFlagged("residenceType")}
                    value={form.residenceType}
                    onChange={(v) => setForm({ ...form, residenceType: v })}
                    options={[
                      { value: "DAY_SCHOLAR", label: "Day Scholar" },
                      { value: "HOSTELLER", label: "Hosteller" },
                    ]}
                  />
                  {form.residenceType === "HOSTELLER" && (
                    <>
                      <FieldInput
                        label="Hostel Name"
                        flagged={isFlagged("hostelName")}
                        value={form.hostelName}
                        onChange={(v) => setForm({ ...form, hostelName: v })}
                        required
                      />
                      <FieldInput
                        label="Room Number"
                        flagged={isFlagged("roomNumber")}
                        value={form.roomNumber}
                        onChange={(v) => setForm({ ...form, roomNumber: v })}
                      />
                    </>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <FieldInput
                    label="Full Name"
                    flagged={isFlagged("fullName")}
                    value={form.fullName}
                    onChange={(v) => setForm({ ...form, fullName: v })}
                    required
                  />
                  <FieldInput
                    label="Employee ID"
                    flagged={isFlagged("employeeId")}
                    value={form.employeeId}
                    onChange={(v) => setForm({ ...form, employeeId: v })}
                    required
                  />
                  <FieldInput
                    label="Department"
                    flagged={isFlagged("department")}
                    value={form.department}
                    onChange={(v) => setForm({ ...form, department: v })}
                    required
                  />
                  <FieldInput
                    label="Designation"
                    flagged={isFlagged("designation")}
                    value={form.designation}
                    onChange={(v) => setForm({ ...form, designation: v })}
                    required
                  />
                  <FieldInput
                    label="Phone Number"
                    flagged={isFlagged("phone")}
                    value={form.phone}
                    onChange={(v) => setForm({ ...form, phone: v })}
                  />
                  <FieldSelect
                    label="Employment Type"
                    flagged={isFlagged("employmentType")}
                    value={form.employmentType}
                    onChange={(v) => setForm({ ...form, employmentType: v })}
                    options={[
                      { value: "PERMANENT", label: "Permanent" },
                      { value: "TEMPORARY", label: "Temporary" },
                      { value: "GUEST", label: "Guest" },
                    ]}
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-border bg-card hover:bg-muted text-xs font-bold text-foreground cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary hover:opacity-90 text-primary-foreground text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                  <span>Save &amp; Resubmit</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function FieldInput({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  flagged = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  flagged?: boolean;
}) {
  return (
    <label className="block space-y-1">
      <span className="flex items-center gap-1.5 text-[11px] font-bold text-foreground">
        {label}
        {flagged && (
          <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[9px] text-rose-600 dark:text-rose-400">
            Flagged
          </span>
        )}
      </span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-xl border px-3 py-2 text-xs text-foreground bg-background focus:outline-none focus:ring-2 ${
          flagged
            ? "border-rose-500 focus:ring-rose-500/30"
            : "border-border focus:ring-primary/30"
        }`}
      />
    </label>
  );
}

function FieldSelect({
  label,
  value,
  onChange,
  options,
  flagged = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  flagged?: boolean;
}) {
  return (
    <label className="block space-y-1">
      <span className="flex items-center gap-1.5 text-[11px] font-bold text-foreground">
        {label}
        {flagged && (
          <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[9px] text-rose-600 dark:text-rose-400">
            Flagged
          </span>
        )}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full rounded-xl border px-3 py-2 text-xs text-foreground bg-background focus:outline-none focus:ring-2 ${
          flagged
            ? "border-rose-500 focus:ring-rose-500/30"
            : "border-border focus:ring-primary/30"
        }`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

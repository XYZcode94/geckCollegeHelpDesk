"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  X,
  UserPlus,
  Loader2,
  AlertCircle,
  CheckCircle2,
  KeyRound,
  Mail,
  User,
  Building2,
  Briefcase,
  Phone,
  Hash,
  Sparkles,
  Shield,
  Copy,
  Check,
  ChevronDown,
} from "lucide-react";

interface CreateStaffModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStaffCreated?: () => void;
}

const STAFF_HIERARCHY_MAP: Record<
  string,
  {
    label: string;
    allowedDepartments: string[];
    allowedDesignations: string[];
    defaultDepartment: string;
    defaultDesignation: string;
  }
> = {
  FACULTY: {
    label: "FACULTY (Teaching)",
    allowedDepartments: [
      "Computer Science & Engineering",
      "CSE (AI & ML)",
      "Civil Engineering",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Applied Sciences & Humanities",
    ],
    allowedDesignations: [
      "Assistant Professor",
      "Associate Professor",
      "Professor",
      "Adjunct Faculty",
      "Lecturer",
    ],
    defaultDepartment: "Computer Science & Engineering",
    defaultDesignation: "Assistant Professor",
  },
  HOD: {
    label: "HOD (Department Head)",
    allowedDepartments: [
      "Computer Science & Engineering",
      "CSE (AI & ML)",
      "Civil Engineering",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Applied Sciences & Humanities",
    ],
    allowedDesignations: ["Professor & HOD", "Associate Professor & HOD"],
    defaultDepartment: "Computer Science & Engineering",
    defaultDesignation: "Professor & HOD",
  },
  DEAN: {
    label: "DEAN (Academic & Executive)",
    allowedDepartments: [
      "Academic Affairs",
      "Student Welfare",
      "Research & Development",
      "Executive Office",
    ],
    allowedDesignations: [
      "Dean of Academic Affairs",
      "Dean of Student Welfare",
      "Dean of R&D",
      "Associate Dean",
    ],
    defaultDepartment: "Academic Affairs",
    defaultDesignation: "Dean of Academic Affairs",
  },
  WEBMASTER: {
    label: "WEBMASTER (Website & Portal Content)",
    allowedDepartments: [
      "Web Development & Digital Operations",
      "Media & Public Relations Cell",
      "IT Infrastructure Cell",
    ],
    allowedDesignations: [
      "Webmaster & Portal Manager",
      "Content Management Lead",
      "Digital Media Coordinator",
    ],
    defaultDepartment: "Web Development & Digital Operations",
    defaultDesignation: "Webmaster & Portal Manager",
  },
  LAB_ASSISTANT: {
    label: "LAB ASSISTANT (Technical)",
    allowedDepartments: [
      "Computer Science & Engineering",
      "Civil Engineering",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Physics & Chemistry Labs",
    ],
    allowedDesignations: ["Senior Lab Technician", "Lab Assistant", "Technical Instructor"],
    defaultDepartment: "Computer Science & Engineering",
    defaultDesignation: "Lab Assistant",
  },
  CLERK: {
    label: "CLERK (Administrative Support)",
    allowedDepartments: [
      "Academic Section",
      "Examination Cell",
      "Student Welfare Section",
      "Establishment Branch",
      "Dispatch & Records",
    ],
    allowedDesignations: ["Senior Clerk", "Junior Clerk", "Office Assistant", "Data Entry Operator"],
    defaultDepartment: "Academic Section",
    defaultDesignation: "Junior Clerk",
  },
  REGISTRAR: {
    label: "REGISTRAR (Administration)",
    allowedDepartments: ["Office of the Registrar", "Administration"],
    allowedDesignations: ["Registrar", "Deputy Registrar", "Assistant Registrar"],
    defaultDepartment: "Office of the Registrar",
    defaultDesignation: "Registrar",
  },
  ACCOUNTANT: {
    label: "ACCOUNTANT (Finance & Accounts)",
    allowedDepartments: ["Accounts & Audit", "Finance Branch", "Billing & Cashier Cell"],
    allowedDesignations: ["Chief Accountant", "Accountant", "Cashier", "Auditor"],
    defaultDepartment: "Accounts & Audit",
    defaultDesignation: "Accountant",
  },
  WARDEN: {
    label: "WARDEN (Hostel & Residential)",
    allowedDepartments: [
      "Hostel Administration",
      "Chief Warden Office",
      "Girls Hostel Campus",
      "Boys Hostel Campus",
    ],
    allowedDesignations: ["Chief Warden", "Hostel Warden", "Assistant Warden", "Hostel Supervisor"],
    defaultDepartment: "Hostel Administration",
    defaultDesignation: "Hostel Warden",
  },
  LIBRARIAN: {
    label: "LIBRARIAN (Library Services)",
    allowedDepartments: ["Central Library", "Digital Resource Center"],
    allowedDesignations: ["Head Librarian", "Assistant Librarian", "Library Attendant"],
    defaultDepartment: "Central Library",
    defaultDesignation: "Head Librarian",
  },
  GUARD: {
    label: "GUARD (Campus Security)",
    allowedDepartments: ["Campus Security", "Main Gate & Checkposts"],
    allowedDesignations: ["Chief Security Officer", "Security Supervisor", "Campus Guard"],
    defaultDepartment: "Campus Security",
    defaultDesignation: "Campus Guard",
  },
  ADMIN: {
    label: "ADMIN (IT & System Administrator)",
    allowedDepartments: ["System Administration", "Executive Office"],
    allowedDesignations: ["System Administrator", "IT Director"],
    defaultDepartment: "System Administration",
    defaultDesignation: "System Administrator",
  },
  SUPER_ADMIN: {
    label: "SUPER ADMIN (Principal / Executive)",
    allowedDepartments: ["System Administration", "Executive Office", "Office of the Principal"],
    allowedDesignations: ["Super Administrator", "Principal", "Director"],
    defaultDepartment: "System Administration",
    defaultDesignation: "Super Administrator",
  },
};

export function CreateStaffModal({
  isOpen,
  onClose,
  onStaffCreated,
}: CreateStaffModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [createdInfo, setCreatedInfo] = useState<{
    message: string;
    employeeId: string;
    email: string;
    tempPassword?: string | null;
  } | null>(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    employeeId: "",
    role: "FACULTY",
    department: STAFF_HIERARCHY_MAP.FACULTY.defaultDepartment,
    designation: STAFF_HIERARCHY_MAP.FACULTY.defaultDesignation,
    phone: "",
    password: "",
  });

  const generateRandomId = () => {
    const year = new Date().getFullYear();
    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    setForm((prev) => ({ ...prev, employeeId: `EMP${year}-${randomDigits}` }));
  };

  useEffect(() => {
    if (isOpen && !form.employeeId) {
      generateRandomId();
    }
  }, [isOpen]);

  const handleRoleChange = (selectedRole: string) => {
    const config = STAFF_HIERARCHY_MAP[selectedRole];
    if (!config) return;

    setForm((prev) => ({
      ...prev,
      role: selectedRole,
      department: config.defaultDepartment,
      designation: config.defaultDesignation,
    }));
  };

  const currentRoleConfig = useMemo(() => {
    return STAFF_HIERARCHY_MAP[form.role] || STAFF_HIERARCHY_MAP.FACULTY;
  }, [form.role]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setCreatedInfo(null);

    const submissionData = {
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      employeeId: form.employeeId.trim().toUpperCase(),
      role: form.role,
      department: form.department.trim(),
      designation: form.designation.trim(),
      phone: form.phone.trim() || null,
      password: form.password.trim() || undefined,
    };

    try {
      const res = await fetch("/api/admin/staff/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submissionData),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to provision staff account.");
      }

      setCreatedInfo({
        message: data.message,
        employeeId: data.staff?.employeeId || submissionData.employeeId,
        email: data.staff?.email || submissionData.email,
        tempPassword: data.generatedPassword || data.rawKey || null,
      });

      if (onStaffCreated) onStaffCreated();

      setForm({
        fullName: "",
        email: "",
        employeeId: "",
        role: "FACULTY",
        department: STAFF_HIERARCHY_MAP.FACULTY.defaultDepartment,
        designation: STAFF_HIERARCHY_MAP.FACULTY.defaultDesignation,
        phone: "",
        password: "",
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error creating staff account.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyPassword = () => {
    if (createdInfo?.tempPassword) {
      navigator.clipboard.writeText(createdInfo.tempPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClose = () => {
    setError(null);
    setCreatedInfo(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-3 sm:p-4 animate-in fade-in duration-150">
      <div className="relative w-full max-w-xl max-h-[90dvh] overflow-y-auto overscroll-contain rounded-2xl border border-border bg-card p-4 sm:p-7 shadow-2xl space-y-5 sm:space-y-6 text-foreground">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border/60 pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary shrink-0">
              <UserPlus className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold tracking-tight text-foreground">Provision Staff Account</h2>
              <p className="text-xs text-muted-foreground">Assign roles, departments, designations & initial access</p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={handleClose}
            className="flex h-10 w-10 sm:h-8 sm:w-8 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive text-xs">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span className="font-medium leading-relaxed">{error}</span>
          </div>
        )}

        {/* Credentials Created Notification */}
        {createdInfo && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-800 dark:text-emerald-300 space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-sm text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{createdInfo.message}</span>
            </div>

            <div className="font-mono text-[11px] bg-background/90 rounded-lg p-3 border border-emerald-500/20 space-y-1.5 shadow-xs">
              <div>Employee ID: <span className="font-bold text-foreground">{createdInfo.employeeId}</span></div>
              <div>Login Email: <span className="text-foreground">{createdInfo.email}</span></div>
              {createdInfo.tempPassword && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 mt-1 border-t border-border/60">
                  <span className="break-all">
                    Temporary Password: <code className="font-bold text-primary px-1.5 py-0.5 rounded bg-accent border border-primary/20">{createdInfo.tempPassword}</code>
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyPassword}
                    className="inline-flex items-center gap-1 min-h-9 px-2 font-sans text-xs font-semibold text-primary hover:underline cursor-pointer shrink-0"
                  >
                    {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Row 1: Full Name & Employee ID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="font-semibold text-foreground">
                Full Name <span className="text-destructive">*</span>
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder="Prof. Rajesh Sharma"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full h-11 sm:h-10 pl-9 pr-3 rounded-lg border border-input bg-background text-foreground text-base sm:text-xs placeholder:text-muted-foreground/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all shadow-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <label className="font-semibold text-foreground">
                  Employee ID <span className="text-destructive">*</span>
                </label>
                <button
                  type="button"
                  onClick={generateRandomId}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Auto-generate</span>
                </button>
              </div>
              <div className="relative flex items-center">
                <Hash className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input
                  type="text"
                  required
                  placeholder="EMP2026-104"
                  value={form.employeeId}
                  onChange={(e) => setForm({ ...form, employeeId: e.target.value.toUpperCase() })}
                  className="w-full h-11 sm:h-10 pl-9 pr-3 rounded-lg border border-input bg-background font-mono font-bold text-foreground text-base sm:text-xs focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Row 2: Email & Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="font-semibold text-foreground">
                Official Institutional Email <span className="text-destructive">*</span>
              </label>
              <div className="relative flex items-center">
                <Mail className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input
                  type="email"
                  required
                  placeholder="r.sharma@gec.ac.in"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full h-11 sm:h-10 pl-9 pr-3 rounded-lg border border-input bg-background text-foreground text-base sm:text-xs placeholder:text-muted-foreground/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all shadow-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-foreground">
                Contact Phone
              </label>
              <div className="relative flex items-center">
                <Phone className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="9876543210"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "") })}
                  className="w-full h-11 sm:h-10 pl-9 pr-3 rounded-lg border border-input bg-background font-mono text-foreground text-base sm:text-xs placeholder:text-muted-foreground/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all shadow-xs"
                />
              </div>
            </div>
          </div>

          {/* Row 3: Role Selection */}
          <div className="space-y-1.5">
            <label className="font-semibold text-foreground">
              Institutional Role & Permissions <span className="text-destructive">*</span>
            </label>
            <div className="relative flex items-center">
              <Shield className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
              <select
                value={form.role}
                onChange={(e) => handleRoleChange(e.target.value)}
                className="w-full h-11 sm:h-10 pl-9 pr-9 appearance-none rounded-lg border border-input bg-background text-foreground text-base sm:text-xs font-medium focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none cursor-pointer transition-all shadow-xs"
              >
                {Object.entries(STAFF_HIERARCHY_MAP).map(([roleKey, roleVal]) => (
                  <option key={roleKey} value={roleKey} className="bg-popover text-popover-foreground py-1">
                    {roleVal.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          {/* Row 4: Cascaded Department & Designation */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className="font-semibold text-foreground truncate block">
                Department / Operating Cell <span className="text-destructive">*</span>
              </label>
              <div className="relative flex items-center">
                <Building2 className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
                <select
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                  className="w-full h-11 sm:h-10 pl-9 pr-9 appearance-none rounded-lg border border-input bg-background text-foreground text-base sm:text-xs font-medium truncate focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none cursor-pointer transition-all shadow-xs"
                >
                  {currentRoleConfig.allowedDepartments.map((dept) => (
                    <option key={dept} value={dept} className="bg-popover text-popover-foreground py-1">
                      {dept}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 h-4 w-4 text-muted-foreground pointer-events-none shrink-0" />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="font-semibold text-foreground truncate block">
                Official Designation <span className="text-destructive">*</span>
              </label>
              <div className="relative flex items-center">
                <Briefcase className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
                <select
                  value={form.designation}
                  onChange={(e) => setForm({ ...form, designation: e.target.value })}
                  className="w-full h-11 sm:h-10 pl-9 pr-9 appearance-none rounded-lg border border-input bg-background text-foreground text-base sm:text-xs font-medium truncate focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none cursor-pointer transition-all shadow-xs"
                >
                  {currentRoleConfig.allowedDesignations.map((desig) => (
                    <option key={desig} value={desig} className="bg-popover text-popover-foreground py-1">
                      {desig}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 h-4 w-4 text-muted-foreground pointer-events-none shrink-0" />
              </div>
            </div>
          </div>

          {/* Row 5: Custom Password Override */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-1.5">
              <label className="font-semibold text-foreground">
                Account Password
              </label>
              <span className="text-[11px] text-muted-foreground">Optional: auto-generates if empty</span>
            </div>
            <div className="relative flex items-center">
              <KeyRound className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
              <input
                type="password"
                placeholder="Leave blank to generate secure temporary password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full h-11 sm:h-10 pl-9 pr-3 rounded-lg border border-input bg-background text-foreground text-base sm:text-xs placeholder:text-muted-foreground/70 focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none transition-all shadow-xs"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-3 border-t border-border/60">
            <button
              type="button"
              onClick={handleClose}
              className="h-11 sm:h-9 px-4 rounded-lg border border-border text-xs font-semibold text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="h-11 sm:h-9 inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-primary text-xs font-bold text-primary-foreground hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer shadow-xs"
            >
              {loading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Provisioning Account...</span>
                </>
              ) : (
                <>
                  <UserPlus className="h-3.5 w-3.5" />
                  <span>Provision Account</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
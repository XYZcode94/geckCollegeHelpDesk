"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  GraduationCap,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Building2,
  Phone,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Check,
  X,
  User,
  Mail,
  Hash,
  Sparkles,
  Home,
  HeartPulse,
  Users2,
} from "lucide-react";
import { validatePassword } from "@/lib/passwordValidator";

type SignupStep = 1 | 2 | 3;

type FormData = {
  fullName: string;
  regNo: string;
  rollNo: string;
  email: string;
  phone: string;
  gender: "MALE" | "FEMALE" | "";
  department: string;
  branch: string;
  admissionType: string;
  admissionYear: string;
  currentSemester: string;
  academicYear: string;
  residenceType: "DAY_SCHOLAR" | "HOSTELLER";
  hostelName: string;
  roomNumber: string;
  currentAddress: string;
  permanentAddress: string;
  guardianName: string;
  guardianPhone: string;
  bloodGroup: string;
  medicalIssues: string;
  emergencyContact: string;
  password: string;
  confirmPassword: string;
};

const STEP_METADATA = [
  { step: 1, title: "Academic", desc: "Identity & Course", icon: Building2 },
  { step: 2, title: "Contact", desc: "Residence & Phones", icon: Phone },
  { step: 3, title: "Security", desc: "Password & Medical", icon: ShieldCheck },
];

const HOSTEL_OPTIONS = {
  MALE: ["Boys Hostel 1", "Boys Hostel 2", "Boys Hostel 3"],
  FEMALE: ["Girls Hostel 1", "Girls Hostel 2"],
} as const;

export default function StudentSignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<SignupStep>(1);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const [form, setForm] = useState<FormData>({
    fullName: "",
    regNo: "",
    rollNo: "",
    email: "",
    phone: "",
    gender: "",
    department: "Computer Science & Engineering",
    branch: "Computer Science & Engineering",
    admissionType: "REGULAR",
    admissionYear: "2026",
    currentSemester: "1",
    academicYear: "2026-2030",
    residenceType: "DAY_SCHOLAR",
    hostelName: "",
    roomNumber: "",
    currentAddress: "",
    permanentAddress: "",
    guardianName: "",
    guardianPhone: "",
    bloodGroup: "Unknown",
    medicalIssues: "",
    emergencyContact: "",
    password: "",
    confirmPassword: "",
  });

  const updateForm = (field: keyof FormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleGenderChange = (newGender: "MALE" | "FEMALE") => {
    setForm((prev) => ({
      ...prev,
      gender: newGender,
      // Reset selected hostel if student changes gender to avoid invalid assignments
      hostelName: "",
    }));
  };

  const { isValid: isPasswordStrong, rules: pwdRules } = useMemo(
    () => validatePassword(form.password),
    [form.password]
  );

  const pwdScore = useMemo(() => {
    let score = 0;
    if (pwdRules.minLength) score++;
    if (pwdRules.hasUppercase) score++;
    if (pwdRules.hasNumber) score++;
    if (pwdRules.hasSpecialChar) score++;
    return score;
  }, [pwdRules]);

  const strengthBadge = useMemo(() => {
    if (!form.password) return null;
    if (pwdScore <= 1) return { label: "Weak", color: "text-destructive bg-destructive/10 border-destructive/20" };
    if (pwdScore <= 3) return { label: "Medium", color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20" };
    return { label: "Strong", color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20" };
  }, [pwdScore, form.password]);

  const validateStep1 = () => {
    if (!form.fullName.trim()) {
      setMessage({ type: "error", text: "Please enter your full legal name." });
      return false;
    }
    if (!/^[a-zA-Z\s.]{2,60}$/.test(form.fullName.trim())) {
      setMessage({ type: "error", text: "Name must contain only alphabetical characters." });
      return false;
    }
    if (!/^\d{8,16}$/.test(form.regNo.trim())) {
      setMessage({ type: "error", text: "Registration Number must be 8 to 16 numeric digits." });
      return false;
    }
    if (!/^[a-zA-Z0-9\-\/]{4,15}$/.test(form.rollNo.trim())) {
      setMessage({ type: "error", text: "Roll Number must contain 4 to 15 valid characters." });
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setMessage({ type: "error", text: "Please provide a valid email address." });
      return false;
    }
    if (!form.gender) {
      setMessage({ type: "error", text: "Please select your gender (Male or Female)." });
      return false;
    }
    setMessage(null);
    return true;
  };

  const validateStep2 = () => {
    if (form.residenceType === "HOSTELLER" && !form.hostelName.trim()) {
      setMessage({
        type: "error",
        text: `Please select your allotted ${form.gender === "MALE" ? "Boys" : "Girls"} hostel.`,
      });
      return false;
    }
    if (form.phone && !/^\+?[0-9]{10,13}$/.test(form.phone.trim())) {
      setMessage({ type: "error", text: "Please provide a valid 10-digit mobile number." });
      return false;
    }
    if (form.guardianPhone && !/^\+?[0-9]{10,13}$/.test(form.guardianPhone.trim())) {
      setMessage({ type: "error", text: "Please provide a valid guardian contact number." });
      return false;
    }
    setMessage(null);
    return true;
  };

  const validateStep3 = () => {
    if (!form.emergencyContact.trim()) {
      setMessage({ type: "error", text: "Emergency contact number is mandatory." });
      return false;
    }
    if (!/^\+?[0-9]{10,13}$/.test(form.emergencyContact.trim())) {
      setMessage({ type: "error", text: "Please provide a valid emergency contact phone number." });
      return false;
    }
    if (!isPasswordStrong) {
      setMessage({ type: "error", text: "Please fulfill all security password complexity standards." });
      return false;
    }
    if (form.password !== form.confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match." });
      return false;
    }
    setMessage(null);
    return true;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validateStep3()) return;

    setLoading(true);
    setMessage(null);

    try {
      const { confirmPassword, ...signupData } = form;

      // Exact route matching your file: src/app/api/auth/student/signup/route.ts
      const response = await fetch("/api/auth/student/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(signupData),
      });

      let data: any = {};
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const rawText = await response.text();
        throw new Error(`Server returned HTTP ${response.status}: ${rawText.slice(0, 80)}...`);
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Registration failed.");
      }

      setMessage({
        type: "success",
        text: "Account created successfully! Redirecting to student login...",
      });
      setTimeout(() => {
        router.push("/student/login");
      }, 1500);
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Unable to complete registration.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-3xl">
        {/* Top Navigation */}
        <div className="flex items-center justify-between mb-6">
          <Link
            href="/student/login"
            className="group inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
          >
            <span className="p-1.5 rounded-xl bg-card border border-border group-hover:bg-muted transition-colors">
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
            Return to Login
          </Link>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[11px] font-medium tracking-wide">
            <Sparkles className="h-3 w-3" />
            Academic Year 2026-2030
          </div>
        </div>

        {/* Main Form Container */}
        <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6 mb-6">
            <div className="flex items-center gap-3.5">
              <div className="h-11 w-11 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-foreground">Student Enrollment</h1>
                <p className="text-xs text-muted-foreground mt-0.5">Government Engineering College Portal</p>
              </div>
            </div>

            {/* Stepper Tabs */}
            <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-muted/60 border border-border">
              {STEP_METADATA.map((item) => {
                const Icon = item.icon;
                const isActive = step === item.step;
                const isCompleted = step > item.step;

                return (
                  <button
                    key={item.step}
                    type="button"
                    onClick={() => {
                      if (item.step === 1) setStep(1);
                      if (item.step === 2 && validateStep1()) setStep(2);
                      if (item.step === 3 && validateStep1() && validateStep2()) setStep(3);
                    }}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${isActive
                        ? "bg-indigo-600 text-white shadow-sm"
                        : isCompleted
                          ? "text-foreground hover:bg-muted"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{item.title}</span>
                    <span className="sm:hidden font-mono">{item.step}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Feedback Messages */}
          {message && (
            <div
              className={`mb-6 p-3.5 rounded-2xl border text-xs flex items-center gap-3 ${message.type === "success"
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                  : "bg-destructive/10 border-destructive/30 text-destructive"
                }`}
            >
              {message.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          {/* Steps Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* STEP 1: Academic Identity */}
            {step === 1 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Personal & Academic Credentials</h3>
                  <p className="text-xs text-muted-foreground">Provide your official enrollment identifiers</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-foreground">Full Name *</label>
                    <div className="relative">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. John Doe"
                        value={form.fullName}
                        onChange={(e) => updateForm("fullName", e.target.value.replace(/[^a-zA-Z\s.]/g, ""))}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:border-indigo-600 focus:outline-none transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-foreground">College Email Address *</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="email"
                        required
                        placeholder="student@college.edu.in"
                        value={form.email}
                        onChange={(e) => updateForm("email", e.target.value)}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:border-indigo-600 focus:outline-none transition"
                      />
                    </div>
                  </div>
                </div>

                {/* Required Gender Radio Selection */}
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground flex items-center gap-1.5">
                    <Users2 className="h-3.5 w-3.5 text-muted-foreground" />
                    <span>Gender *</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label
                      className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border cursor-pointer text-xs font-medium transition ${form.gender === "MALE"
                          ? "border-indigo-600 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold"
                          : "border-border bg-muted/20 text-muted-foreground hover:bg-muted/40"
                        }`}
                    >
                      <input
                        type="radio"
                        name="gender"
                        value="MALE"
                        checked={form.gender === "MALE"}
                        onChange={() => handleGenderChange("MALE")}
                        className="sr-only"
                      />
                      <span>Male</span>
                    </label>

                    <label
                      className={`flex items-center justify-center gap-2 p-2.5 rounded-xl border cursor-pointer text-xs font-medium transition ${form.gender === "FEMALE"
                          ? "border-indigo-600 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-semibold"
                          : "border-border bg-muted/20 text-muted-foreground hover:bg-muted/40"
                        }`}
                    >
                      <input
                        type="radio"
                        name="gender"
                        value="FEMALE"
                        checked={form.gender === "FEMALE"}
                        onChange={() => handleGenderChange("FEMALE")}
                        className="sr-only"
                      />
                      <span>Female</span>
                    </label>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-foreground">Registration Number *</label>
                    <div className="relative">
                      <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="text"
                        required
                        placeholder="8-16 numeric digits"
                        value={form.regNo}
                        onChange={(e) => updateForm("regNo", e.target.value.replace(/\D/g, ""))}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-mono text-foreground placeholder:text-muted-foreground focus:border-indigo-600 focus:outline-none transition"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-foreground">Roll Number *</label>
                    <div className="relative">
                      <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. 22CSE045"
                        value={form.rollNo}
                        onChange={(e) =>
                          updateForm("rollNo", e.target.value.replace(/[^a-zA-Z0-9\-\/]/g, "").toUpperCase())
                        }
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-mono text-foreground placeholder:text-muted-foreground focus:border-indigo-600 focus:outline-none transition"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-xs font-medium text-foreground">Academic Department</label>
                    <select
                      value={form.department}
                      onChange={(e) => {
                        updateForm("department", e.target.value);
                        updateForm("branch", e.target.value);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:border-indigo-600 focus:outline-none transition cursor-pointer"
                    >
                      <option>Computer Science & Engineering</option>
                      <option>CSE (AI & ML)</option>
                      <option>Civil Engineering</option>
                      <option>Mechanical Engineering</option>
                      <option>Electrical Engineering</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-foreground">Admission</label>
                      <select
                        value={form.admissionType}
                        onChange={(e) => {
                          const val = e.target.value;
                          updateForm("admissionType", val);
                          updateForm("currentSemester", val === "LATERAL_ENTRY" ? "3" : "1");
                        }}
                        className="w-full px-2.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:border-indigo-600 focus:outline-none transition cursor-pointer"
                      >
                        <option value="REGULAR">Regular</option>
                        <option value="LATERAL_ENTRY">Lateral</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-foreground">Semester</label>
                      <select
                        value={form.currentSemester}
                        onChange={(e) => updateForm("currentSemester", e.target.value)}
                        className="w-full px-2.5 py-2.5 rounded-xl border border-border bg-background text-sm font-mono text-foreground focus:border-indigo-600 focus:outline-none transition cursor-pointer"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                          <option key={s} value={s}>
                            Sem {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep1()) setStep(2);
                    }}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition shadow-sm"
                  >
                    Proceed to Contact Details
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Contact & Residence */}
            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Contact & Accommodation</h3>
                  <p className="text-xs text-muted-foreground">Provide verified phone numbers and residence status</p>
                </div>

                {/* Residence Type Segmented Toggle */}
                <div className="space-y-2">
                  <label className="text-xs font-medium text-foreground">Campus Residence Type</label>
                  <div className="grid grid-cols-2 gap-2 p-1.5 bg-muted/50 border border-border rounded-2xl">
                    <button
                      type="button"
                      onClick={() => {
                        updateForm("residenceType", "DAY_SCHOLAR");
                        updateForm("hostelName", "");
                        updateForm("roomNumber", "");
                      }}
                      className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition ${form.residenceType === "DAY_SCHOLAR"
                          ? "bg-card text-foreground border border-border shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                      <Home className="h-3.5 w-3.5" />
                      Day Scholar
                    </button>
                    <button
                      type="button"
                      onClick={() => updateForm("residenceType", "HOSTELLER")}
                      className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition ${form.residenceType === "HOSTELLER"
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                      <Building2 className="h-3.5 w-3.5" />
                      Hostel Inmate
                    </button>
                  </div>
                </div>

                {/* Dynamic Gender-Filtered Hostel Selection (Boys Hostel 1-3 vs Girls Hostel 1-2) */}
                {form.residenceType === "HOSTELLER" && (
                  <div className="grid sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-indigo-500/5 border border-indigo-500/20">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-foreground">
                        Allotted {form.gender === "MALE" ? "Boys" : "Girls"} Hostel *
                      </label>
                      <select
                        required
                        value={form.hostelName}
                        onChange={(e) => updateForm("hostelName", e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-sm text-foreground focus:border-indigo-600 focus:outline-none transition cursor-pointer"
                      >
                        <option value="">
                          {form.gender ? `Choose allotted ${form.gender === "MALE" ? "Boys" : "Girls"} hostel...` : "Select Gender in Step 1 first"}
                        </option>
                        {form.gender &&
                          HOSTEL_OPTIONS[form.gender].map((hostel) => (
                            <option key={hostel} value={hostel}>
                              {hostel}
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-foreground">Room Number (Optional)</label>
                      <input
                        type="text"
                        placeholder="e.g. B-204"
                        value={form.roomNumber}
                        onChange={(e) => updateForm("roomNumber", e.target.value)}
                        className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-sm font-mono text-foreground focus:border-indigo-600 focus:outline-none transition"
                      />
                    </div>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-foreground">Student Phone Number</label>
                    <input
                      type="tel"
                      placeholder="10-digit mobile number"
                      value={form.phone}
                      onChange={(e) => updateForm("phone", e.target.value.replace(/\D/g, ""))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-mono text-foreground focus:border-indigo-600 focus:outline-none transition"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-foreground">Current Address</label>
                    <input
                      type="text"
                      placeholder="City, District, State"
                      value={form.currentAddress}
                      onChange={(e) => updateForm("currentAddress", e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:border-indigo-600 focus:outline-none transition"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-foreground">Guardian / Parent Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Robert Doe"
                      value={form.guardianName}
                      onChange={(e) => updateForm("guardianName", e.target.value.replace(/[^a-zA-Z\s.]/g, ""))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:border-indigo-600 focus:outline-none transition"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-foreground">Guardian Contact Number</label>
                    <input
                      type="tel"
                      placeholder="Parent mobile number"
                      value={form.guardianPhone}
                      onChange={(e) => updateForm("guardianPhone", e.target.value.replace(/\D/g, ""))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-mono text-foreground focus:border-indigo-600 focus:outline-none transition"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="w-1/3 py-2.5 px-4 rounded-xl border border-border bg-background hover:bg-muted text-foreground font-semibold text-xs transition"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep2()) setStep(3);
                    }}
                    className="w-2/3 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition shadow-sm"
                  >
                    Continue to Security
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Security & Health */}
            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Account Protection & Health Profile</h3>
                  <p className="text-xs text-muted-foreground">Configure your portal credentials and emergency details</p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-foreground">Blood Group</label>
                    <select
                      value={form.bloodGroup}
                      onChange={(e) => updateForm("bloodGroup", e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm text-foreground focus:border-indigo-600 focus:outline-none transition cursor-pointer"
                    >
                      {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"].map((g) => (
                        <option key={g}>{g}</option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-foreground">Emergency Phone Number *</label>
                    <div className="relative">
                      <HeartPulse className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-rose-500" />
                      <input
                        type="tel"
                        required
                        placeholder="Priority SOS contact"
                        value={form.emergencyContact}
                        onChange={(e) => updateForm("emergencyContact", e.target.value.replace(/\D/g, ""))}
                        className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-mono text-foreground focus:border-indigo-600 focus:outline-none transition"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-foreground">Pre-existing Medical Issues (Optional)</label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Asthma, Allergies, or nil"
                    value={form.medicalIssues}
                    onChange={(e) => updateForm("medicalIssues", e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-sm text-foreground focus:border-indigo-600 focus:outline-none transition resize-none placeholder:text-muted-foreground"
                  />
                </div>

                {/* Password Fields & Validator */}
                <div className="p-4 rounded-2xl border border-border bg-muted/20 space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-medium text-foreground">Password *</label>
                        {strengthBadge && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${strengthBadge.color}`}>
                            {strengthBadge.label}
                          </span>
                        )}
                      </div>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={form.password}
                          onChange={(e) => updateForm("password", e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full pl-10 pr-10 py-2 rounded-xl border border-border bg-background text-sm text-foreground focus:border-indigo-600 focus:outline-none transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-foreground">Confirm Password *</label>
                      <div className="relative">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <input
                          type={showConfirmPassword ? "text" : "password"}
                          value={form.confirmPassword}
                          onChange={(e) => updateForm("confirmPassword", e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full pl-10 pr-10 py-2 rounded-xl border border-border bg-background text-sm text-foreground focus:border-indigo-600 focus:outline-none transition"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Strength Bar */}
                  <div className="space-y-2 pt-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((bar) => (
                        <div
                          key={bar}
                          className={`h-1.5 rounded-full transition-all duration-300 ${pwdScore >= bar
                              ? pwdScore <= 1
                                ? "bg-rose-500"
                                : pwdScore <= 3
                                  ? "bg-amber-500"
                                  : "bg-emerald-500"
                              : "bg-muted"
                            }`}
                        />
                      ))}
                    </div>

                    {/* Requirements Checklist */}
                    <div className="grid grid-cols-2 gap-2 text-[11px] text-muted-foreground pt-1">
                      <span className={`flex items-center gap-1.5 ${pwdRules.minLength ? "text-emerald-600 dark:text-emerald-400 font-semibold" : ""}`}>
                        {pwdRules.minLength ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        8+ characters
                      </span>
                      <span className={`flex items-center gap-1.5 ${pwdRules.hasUppercase ? "text-emerald-600 dark:text-emerald-400 font-semibold" : ""}`}>
                        {pwdRules.hasUppercase ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        1 uppercase letter
                      </span>
                      <span className={`flex items-center gap-1.5 ${pwdRules.hasNumber ? "text-emerald-600 dark:text-emerald-400 font-semibold" : ""}`}>
                        {pwdRules.hasNumber ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        1 numeric digit
                      </span>
                      <span className={`flex items-center gap-1.5 ${pwdRules.hasSpecialChar ? "text-emerald-600 dark:text-emerald-400 font-semibold" : ""}`}>
                        {pwdRules.hasSpecialChar ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        1 special symbol
                      </span>
                    </div>
                  </div>
                </div>

                {/* Submit Actions */}
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-1/3 py-2.5 px-4 rounded-xl border border-border bg-background hover:bg-muted text-foreground font-semibold text-xs transition"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !isPasswordStrong || form.password !== form.confirmPassword}
                    className="w-2/3 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-xs transition shadow-sm"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4" />
                        <span>Complete Registration</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          Already registered?{" "}
          <Link href="/student/login" className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold">
            Sign in to your account
          </Link>
        </p>
      </div>
    </div>
  );
}
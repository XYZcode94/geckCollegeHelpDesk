"use client";

import React, { useState, useMemo, useEffect, useRef } from "react";
import { generatePassword } from "@/lib/passwordGenerator";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import type { TurnstileAction } from "@/lib/turnstile";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCelebration } from "@/components/ui/CelebrationOverlay";
import { motion, AnimatePresence } from "framer-motion";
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
  Calendar,
  Layers,
  ChevronDown,
  ClipboardCheck,
  KeyRound,
  RefreshCw,
} from "lucide-react";
import { validatePassword } from "@/lib/passwordValidator";
import { getEligibleSemester, AdmissionType } from "@/lib/academicRules";
import { HouseSelector, formatHouseLabel, type StudentHouseValue } from "@/components/student/HouseSelector";
import {
  DEFAULT_PROGRESSION_POLICY,
  resolveSignupSemester,
  type AcademicProgressionPolicy,
} from "@/lib/academicProgressionRules";

type SignupStep = 1 | 2 | 3 | 4;

type FormData = {
  fullName: string;
  regNo: string;
  rollNo: string;
  email: string;
  phone: string;
  gender: "MALE" | "FEMALE" | "";
  department: string;
  branch: string;
  admissionType: AdmissionType;
  admissionYear: string;
  currentSemester: string;
  academicYear: string;
  residenceType: "DAY_SCHOLAR" | "HOSTELLER";
  hostelName: string;
  roomNumber: string;
  house: StudentHouseValue | "";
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

const ACADEMIC_DEPARTMENTS = [
  { name: "Computer Science & Engineering", code: "CSE" },
  { name: "Computer Science & Engineering (AI & Machine Learning)", code: "AIML" },
  { name: "Electronics & Communication Engineering", code: "ECE" },
  { name: "Electrical Engineering", code: "EE" },
  { name: "Mechanical Engineering", code: "MECH" },
  { name: "Civil Engineering", code: "CIVIL" },
] as const;

const STEP_METADATA = [
  { step: 1, title: "Academic", icon: Building2 },
  { step: 2, title: "Contact", icon: Phone },
  { step: 3, title: "Security", icon: ShieldCheck },
  { step: 4, title: "Review & OTP", icon: ClipboardCheck },
];

const HOSTEL_OPTIONS = {
  MALE: ["Boys Hostel 1", "Boys Hostel 2", "Boys Hostel 3"],
  FEMALE: ["Girls Hostel 1", "Girls Hostel 2"],
} as const;

export default function StudentSignupPage() {
  const router = useRouter();
  const { celebrate } = useCelebration();
  const [step, setStep] = useState<SignupStep>(1);
  const [loading, setLoading] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [pendingCaptcha, setPendingCaptcha] = useState<{
    action: TurnstileAction;
    nonce: number;
  } | null>(null);
  const captchaResolverRef = useRef<((token: string | null) => void) | null>(null);

  const requestTurnstileToken = (action: TurnstileAction): Promise<string | null> => {
    const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
    if (!siteKey) return Promise.resolve(null);
    return new Promise((resolve) => {
      captchaResolverRef.current = resolve;
      setPendingCaptcha({ action, nonce: Date.now() });
    });
  };

  const resolveCaptcha = (token: string | null) => {
    const resolve = captchaResolverRef.current;
    captchaResolverRef.current = null;
    setPendingCaptcha(null);
    resolve?.(token);
  };
  const [otpSent, setOtpSent] = useState(false);
  const [enteredOtp, setEnteredOtp] = useState("");
  const [waStatus, setWaStatus] = useState<{
    checked: boolean;
    loading: boolean;
    mode: "OPTIONAL" | "REQUIRED";
    whatsappAvailable: boolean;
    phoneRequiredWhenProvided: boolean;
    canSkipWhenUnavailable: boolean;
    message: string;
  }>({
    checked: false,
    loading: false,
    mode: "OPTIONAL",
    whatsappAvailable: false,
    phoneRequiredWhenProvided: false,
    canSkipWhenUnavailable: true,
    message: "",
  });
  const [phoneOtpLoading, setPhoneOtpLoading] = useState(false);
  const [phoneOtpVerifying, setPhoneOtpVerifying] = useState(false);
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [enteredPhoneOtp, setEnteredPhoneOtp] = useState("");
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [phoneVerificationToken, setPhoneVerificationToken] = useState<string | null>(null);
  const [phoneStatusNote, setPhoneStatusNote] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  // Auto-dismiss transient success feedback (e.g. "Profile photo uploaded successfully.")
  useEffect(() => {
    if (message?.type !== "success" || submittedRef) return;
    const id = setTimeout(() => setMessage(null), 3000);
    return () => clearTimeout(id);
  }, [message, submittedRef]);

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
    house: "",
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

  const [progressionPolicy, setProgressionPolicy] = useState<AcademicProgressionPolicy>(
    DEFAULT_PROGRESSION_POLICY
  );

  const eligibleBatchYears = useMemo(() => {
    const activeRules = progressionPolicy.batchRules.filter((r) => r.allowRegistration !== false);
    if (activeRules.length > 0) {
      return activeRules.map((r) => r.admissionYear).sort((a, b) => b - a);
    }
    return [2026, 2025, 2024, 2023];
  }, [progressionPolicy]);

  const activeBatchRule = useMemo(
    () =>
      progressionPolicy.batchRules.find(
        (r) => String(r.admissionYear) === String(form.admissionYear)
      ),
    [progressionPolicy, form.admissionYear]
  );

  const syncBatchFields = (
    nextYear: string,
    nextType: AdmissionType,
    policy: AcademicProgressionPolicy
  ) => {
    const startYear = parseInt(nextYear, 10);
    const rule = policy.batchRules.find((r) => String(r.admissionYear) === String(nextYear));
    const resolved = resolveSignupSemester(policy, startYear, nextType);
    const fallbackSem = getEligibleSemester(nextYear, nextType);
    const duration = nextType === "LATERAL_ENTRY" ? 3 : 4;
    return {
      semester:
        rule?.progressionMode === "EXCEPTIONAL"
          ? undefined
          : String(resolved.valid ? resolved.semester : fallbackSem),
      academicYear: resolved.academicYear || `${startYear}-${startYear + duration}`,
    };
  };

  useEffect(() => {
    let active = true;
    fetch("/api/academic-progression/config", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.success || !json.config) return;
        const policy = json.config as AcademicProgressionPolicy;
        setProgressionPolicy(policy);
        setForm((prev) => {
          const synced = syncBatchFields(prev.admissionYear, prev.admissionType, policy);
          return {
            ...prev,
            ...(synced.semester ? { currentSemester: synced.semester } : {}),
            academicYear: synced.academicYear,
          };
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const updateForm = (field: keyof FormData, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === "admissionYear" || field === "admissionType") {
        const synced = syncBatchFields(
          field === "admissionYear" ? value : prev.admissionYear,
          (field === "admissionType" ? value : prev.admissionType) as AdmissionType,
          progressionPolicy
        );
        if (synced.semester) next.currentSemester = synced.semester;
        next.academicYear = synced.academicYear;
      }
      return next;
    });
  };

  const handleGenderChange = (newGender: "MALE" | "FEMALE") => {
    setForm((prev) => ({
      ...prev,
      gender: newGender,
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
    if (pwdRules.hasLowercase) score++;
    if (pwdRules.hasNumber) score++;
    if (pwdRules.hasSpecialChar) score++;
    return score;
  }, [pwdRules]);

  const strengthBadge = useMemo(() => {
    if (!form.password) return null;
    if (pwdScore <= 1) return { label: "Weak", color: "text-rose-500 bg-rose-500/10 border-rose-500/20" };
    if (pwdScore <= 3) return { label: "Medium", color: "text-amber-500 bg-amber-500/10 border-amber-500/20" };
    return { label: "Strong", color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20" };
  }, [pwdScore, form.password]);

  const validateStep1 = () => {
    if (!form.fullName.trim()) {
      setMessage({ type: "error", text: "Please enter your full legal name as on your 10th Marksheet or official ID card." });
      return false;
    }
    if (!/^[a-zA-Z\s.]{2,60}$/.test(form.fullName.trim())) {
      setMessage({ type: "error", text: "Full name must only contain alphabetic letters, spaces, and periods." });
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
      setMessage({ type: "error", text: "Please specify your gender." });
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
      setMessage({ type: "error", text: "Priority emergency SOS contact phone is mandatory." });
      return false;
    }
    if (!/^\+?[0-9]{10,13}$/.test(form.emergencyContact.trim())) {
      setMessage({ type: "error", text: "Please provide a valid emergency phone number." });
      return false;
    }
    if (!isPasswordStrong) {
      setMessage({ type: "error", text: "Password does not meet required complexity standards." });
      return false;
    }
    if (form.password !== form.confirmPassword) {
      setMessage({ type: "error", text: "Passwords do not match." });
      return false;
    }
    setMessage(null);
    return true;
  };

  const handleRequestOtp = async () => {
    setOtpLoading(true);
    setMessage(null);
    try {
      const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
      const turnstileToken = await requestTurnstileToken("email_otp_send");
      if (siteKey && !turnstileToken) {
        return;
      }
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          fullName: form.fullName,
          regNo: form.regNo,
          rollNo: form.rollNo,
          turnstileToken: turnstileToken || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to dispatch OTP.");
      }

      setOtpSent(true);
      setMessage({ type: "success", text: `Verification code dispatched to ${form.email}` });
    } catch (err: unknown) {
      setMessage({ type: "error", text: err instanceof Error ? err.message : "Failed to dispatch OTP." });
    } finally {
      setOtpLoading(false);
    }
  };

  const checkWhatsAppStatus = async () => {
    setWaStatus((prev) => ({ ...prev, loading: true }));
    try {
      const res = await fetch("/api/auth/otp/whatsapp/status", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.success) {
        setWaStatus({
          checked: true,
          loading: false,
          mode: data.mode === "REQUIRED" ? "REQUIRED" : "OPTIONAL",
          whatsappAvailable: Boolean(data.whatsappAvailable),
          phoneRequiredWhenProvided: Boolean(data.phoneRequiredWhenProvided),
          canSkipWhenUnavailable: Boolean(data.canSkipWhenUnavailable),
          message: String(data.message || ""),
        });
        return;
      }
    } catch {
      // Treat failed status lookup as unavailable
    }
    setWaStatus((prev) => ({
      ...prev,
      checked: true,
      loading: false,
      whatsappAvailable: false,
      phoneRequiredWhenProvided: prev.mode === "REQUIRED",
      canSkipWhenUnavailable: prev.mode !== "REQUIRED",
      message: "WhatsApp verification service is temporarily unreachable.",
    }));
  };

  useEffect(() => {
    if (step === 4 && form.phone.trim()) {
      void checkWhatsAppStatus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, form.phone]);

  // Changing phone number immediately invalidates any prior WhatsApp verification
  const [verifiedPhoneSnapshot, setVerifiedPhoneSnapshot] = useState<string>("");
  useEffect(() => {
    if (verifiedPhoneSnapshot && form.phone !== verifiedPhoneSnapshot) {
      setPhoneOtpSent(false);
      setEnteredPhoneOtp("");
      setPhoneVerified(false);
      setPhoneVerificationToken(null);
      setPhoneStatusNote(null);
      setVerifiedPhoneSnapshot("");
    }
  }, [form.phone, verifiedPhoneSnapshot]);

  const handleRequestPhoneOtp = async () => {
    const cleanPhone = form.phone.trim();
    if (!cleanPhone) return;
    setPhoneOtpLoading(true);
    setPhoneStatusNote(null);
    try {
      const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
      const turnstileToken = await requestTurnstileToken("phone_otp_send");
      if (siteKey && !turnstileToken) {
        return;
      }
      const res = await fetch("/api/auth/otp/phone/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleanPhone, turnstileToken: turnstileToken || undefined }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        if (data.code === "WHATSAPP_UNAVAILABLE") {
          setWaStatus({
            checked: true,
            loading: false,
            mode: data.mode === "REQUIRED" ? "REQUIRED" : "OPTIONAL",
            whatsappAvailable: false,
            phoneRequiredWhenProvided: data.mode === "REQUIRED",
            canSkipWhenUnavailable: Boolean(data.canSkip),
            message: String(data.message || "WhatsApp OTP is currently unavailable."),
          });
        }
        setPhoneStatusNote({
          type: data.canSkip ? "info" : "error",
          text: data.message || "Unable to send WhatsApp OTP.",
        });
        return;
      }
      setPhoneOtpSent(true);
      setWaStatus((prev) => ({
        ...prev,
        checked: true,
        whatsappAvailable: true,
        phoneRequiredWhenProvided: true,
        canSkipWhenUnavailable: false,
      }));
      setPhoneStatusNote({
        type: "success",
        text: data.message || "Verification code sent to your WhatsApp.",
      });
    } catch {
      setPhoneStatusNote({
        type: "error",
        text: "Network error while contacting WhatsApp OTP service.",
      });
    } finally {
      setPhoneOtpLoading(false);
    }
  };

  const handleVerifyPhoneOtp = async () => {
    const cleanPhone = form.phone.trim();
    if (!cleanPhone || enteredPhoneOtp.length !== 6) {
      setPhoneStatusNote({
        type: "error",
        text: "Please enter the 6-digit WhatsApp verification code.",
      });
      return;
    }
    setPhoneOtpVerifying(true);
    setPhoneStatusNote(null);
    try {
      const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
      const turnstileToken = await requestTurnstileToken("phone_otp_verify");
      if (siteKey && !turnstileToken) {
        return;
      }
      const res = await fetch("/api/auth/otp/phone/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: cleanPhone,
          otp: enteredPhoneOtp,
          turnstileToken: turnstileToken || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.phoneVerificationToken) {
        setPhoneStatusNote({
          type: "error",
          text: data.message || "Incorrect WhatsApp verification code.",
        });
        return;
      }
      setPhoneVerified(true);
      setPhoneVerificationToken(data.phoneVerificationToken);
      setVerifiedPhoneSnapshot(form.phone);
      setPhoneStatusNote({
        type: "success",
        text: "Phone number verified via WhatsApp.",
      });
    } catch {
      setPhoneStatusNote({
        type: "error",
        text: "Unable to verify WhatsApp OTP right now.",
      });
    } finally {
      setPhoneOtpVerifying(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage({ type: "error", text: "Profile photo must be a JPEG, PNG, or WebP image." });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ type: "error", text: "Profile photo must be 5MB or smaller." });
      return;
    }
    setPhotoUploading(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append("folder", "registration-photos");
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Photo upload failed.");
      }
      setProfileImage(data.fileUrl || data.url);
      setMessage({ type: "success", text: "Profile photo uploaded successfully." });
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Could not upload profile photo.",
      });
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (photoUploading) {
      setMessage({ type: "error", text: "Please wait for your profile photo upload to finish." });
      return;
    }
    if (!enteredOtp || enteredOtp.length !== 6) {
      setMessage({ type: "error", text: "Please enter the 6-digit confirmation code." });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";
      const turnstileToken = await requestTurnstileToken("student_signup");
      if (siteKey && !turnstileToken) {
        return;
      }
      const { confirmPassword, ...submissionPayload } = form;
      void confirmPassword;
      const res = await fetch("/api/student/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...submissionPayload,
          house: form.house || null,
          profileImage: profileImage || undefined,
          otp: enteredOtp,
          phoneVerificationToken: phoneVerificationToken || undefined,
          turnstileToken: turnstileToken || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        // Automatically jump to the failing step while preserving all entered values
        if (
          data.firstErrorStep &&
          [1, 2, 3, 4].includes(Number(data.firstErrorStep))
        ) {
          setStep(Number(data.firstErrorStep) as SignupStep);
        }
        setMessage({
          type: "error",
          text: data.message || "Application could not be submitted.",
        });
        return;
      }

      const ref = data.application?.applicationRef;
      setSubmittedRef(ref || "SUBMITTED");
      celebrate({
        level: "milestone",
        title: "Welcome to GECK College Helpdesk!",
        message:
          "Your application has been submitted successfully. You can track its verification status anytime.",
        refCode: ref || undefined,
        actionLabel: "Track Application",
        onAction: () => {
          if (ref) {
            router.push(`/student/application-status?ref=${encodeURIComponent(ref)}`);
          }
        },
      });
      setMessage({
        type: "success",
        text: `Application ${ref || ""} submitted for staff verification. Redirecting to status tracker...`,
      });
      setTimeout(() => {
        router.push(
          `/student/application-status?ref=${encodeURIComponent(ref || "")}&email=${encodeURIComponent(form.email.trim().toLowerCase())}`
        );
      }, 1400);
    } catch (err) {
      setMessage({
        type: "error",
        text: err instanceof Error ? err.message : "Network error while submitting application.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="mx-auto w-full max-w-3xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link
            href="/student/login"
            className="group inline-flex items-center gap-2 min-h-11 text-xs font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground transition-colors"
          >
            <span className="p-2.5 rounded-xl bg-card border border-border group-hover:bg-muted transition-colors shadow-xs">
              <ArrowLeft className="h-3.5 w-3.5" />
            </span>
            Return to Login
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/student/application-status"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border bg-card text-foreground text-xs font-bold hover:border-primary/40 transition-colors"
            >
              Track Application →
            </Link>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/20 bg-primary/10 text-primary text-xs font-bold tracking-wide uppercase font-mono">
              <Sparkles className="h-3.5 w-3.5" />
              Session: {form.academicYear}
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-card p-4 sm:p-8 lg:p-10 shadow-2xl transition-all">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-5 border-b border-border pb-6 mb-8">
            <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
              <div className="h-11 w-11 sm:h-12 sm:w-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 shadow-xs">
                <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div className="min-w-0">
                <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-foreground break-words">
                  Student Enrollment
                </h1>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Government Engineering College Kishanganj
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-start gap-1 p-1 rounded-2xl bg-muted/60 border border-border shrink-0">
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
                      if (item.step === 4 && validateStep1() && validateStep2() && validateStep3()) setStep(4);
                    }}
                    className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 min-h-10 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${isActive
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : isCompleted
                        ? "text-foreground hover:bg-muted/80"
                        : "text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="hidden md:inline">{item.title}</span>
                    <span className="md:hidden font-mono text-[11px]">{item.step}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {message && (
            <div
              className={`mb-6 p-4 rounded-2xl border text-xs flex items-center gap-3 animate-in fade-in duration-200 ${message.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                : "bg-destructive/10 border-destructive/30 text-destructive"
                }`}
            >
              {message.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span className="leading-relaxed">{message.text}</span>
            </div>
          )}

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="border-b border-border/50 pb-3">
                  <h2 className="text-sm font-bold text-foreground">Academic Identification &amp; Degree</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Enter credentials as allotted by BCECEB or State Technical Board.
                  </p>
                </div>

                {/* Profile Photo Upload (Optional, optimized to WebP via centralized uploader) */}
                <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-muted/30 p-4">
                  {profileImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profileImage}
                      alt="Profile preview"
                      className="h-16 w-16 rounded-2xl object-cover border border-border shrink-0"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center shrink-0">
                      <User className="h-6 w-6" />
                    </div>
                  )}
                  <div className="flex-1 min-w-[180px] space-y-1">
                    <div className="text-xs font-bold text-foreground">
                      Profile Photo (Optional)
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      JPEG, PNG, or WebP · Max 5MB. Preserved through review and attached to your account upon approval.
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <label className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground cursor-pointer hover:opacity-90">
                        {photoUploading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        <span>
                          {photoUploading
                            ? "Uploading..."
                            : profileImage
                              ? "Replace Photo"
                              : "Upload Photo"}
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          disabled={photoUploading}
                          onChange={handlePhotoUpload}
                          className="sr-only"
                        />
                      </label>
                      {profileImage && (
                        <button
                          type="button"
                          disabled={photoUploading}
                          onClick={() => setProfileImage(null)}
                          className="inline-flex items-center gap-1 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-bold text-destructive hover:bg-destructive/10 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" /> Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                        Full Legal Name *
                      </label>
                      <span className="text-[10px] font-mono text-primary font-semibold">
                        10th Marksheet / Official ID
                      </span>
                    </div>
                    <div className="relative group">
                      <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rahul Kumar"
                        value={form.fullName}
                        onChange={(e) => updateForm("fullName", e.target.value.replace(/[^a-zA-Z\s.]/g, ""))}
                        className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition shadow-xs"
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-tight">
                      Must match character-by-character with your <strong>Class 10th Certificate</strong> or <strong>Aadhaar Card</strong>.
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                      Verification Email *
                    </label>
                    <div className="relative group">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                      <input
                        type="email"
                        required
                        placeholder="student@geckishanganj.org"
                        value={form.email}
                        onChange={(e) => updateForm("email", e.target.value)}
                        className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition shadow-xs"
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground leading-tight">
                      A single-use OTP will be dispatched here to confirm ownership.
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                    Gender *
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => handleGenderChange("MALE")}
                      className={`flex items-center justify-center gap-2.5 min-h-11 p-2.5 rounded-xl border text-xs font-bold transition shadow-xs cursor-pointer ${form.gender === "MALE"
                        ? "border-primary bg-primary/10 text-primary ring-1 ring-primary"
                        : "border-border bg-muted/20 text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                        }`}
                    >
                      <User className="h-3.5 w-3.5" />
                      <span>Male</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGenderChange("FEMALE")}
                      className={`flex items-center justify-center gap-2.5 min-h-11 p-2.5 rounded-xl border text-xs font-bold transition shadow-xs cursor-pointer ${form.gender === "FEMALE"
                        ? "border-primary bg-primary/10 text-primary ring-1 ring-primary"
                        : "border-border bg-muted/20 text-muted-foreground hover:bg-muted/40 hover:text-foreground"
                        }`}
                    >
                      <User className="h-3.5 w-3.5" />
                      <span>Female</span>
                    </button>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                      BEU / University Reg Number *
                    </label>
                    <div className="relative group">
                      <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                      <input
                        type="text"
                        inputMode="numeric"
                        required
                        placeholder="8-16 numeric digits"
                        value={form.regNo}
                        onChange={(e) => updateForm("regNo", e.target.value.replace(/\D/g, ""))}
                        className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm font-mono text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition shadow-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                      Class Roll Number *
                    </label>
                    <div className="relative group">
                      <Hash className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. 23CSE012"
                        value={form.rollNo}
                        onChange={(e) =>
                          updateForm("rollNo", e.target.value.replace(/[^a-zA-Z0-9\-\/]/g, "").toUpperCase())
                        }
                        className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm font-mono text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition shadow-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                    Academic Department *
                  </label>
                  <div className="relative">
                    <Layers className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    <select
                      value={form.department}
                      onChange={(e) => {
                        updateForm("department", e.target.value);
                        updateForm("branch", e.target.value);
                      }}
                      className="w-full min-h-11 pl-10 pr-10 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition cursor-pointer appearance-none shadow-xs"
                    >
                      {ACADEMIC_DEPARTMENTS.map((dept) => (
                        <option key={dept.code} value={dept.name}>
                          {dept.name} ({dept.code})
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-primary" />
                      <span>Admission Year *</span>
                    </label>
                    <div className="relative">
                      <select
                        value={form.admissionYear}
                        onChange={(e) => updateForm("admissionYear", e.target.value)}
                        className="w-full min-h-11 px-3 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm font-mono text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition cursor-pointer appearance-none shadow-xs"
                      >
                        {eligibleBatchYears.map((yr) => (
                          <option key={yr} value={yr.toString()}>
                            {yr} Batch
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                      Admission Type *
                    </label>
                    <div className="relative">
                      <select
                        value={form.admissionType}
                        onChange={(e) => updateForm("admissionType", e.target.value)}
                        className="w-full min-h-11 px-3 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition cursor-pointer appearance-none shadow-xs"
                      >
                        <option value="REGULAR">Regular (4-Year)</option>
                        <option value="LATERAL_ENTRY">Lateral Entry (LE)</option>
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                        Current Semester
                      </label>
                      <span className="text-[10px] font-mono font-bold text-primary bg-primary/10 px-1.5 py-0.2 rounded">
                        {activeBatchRule?.progressionMode === "EXCEPTIONAL"
                          ? "Exceptional Cohort"
                          : "Policy-assigned"}
                      </span>
                    </div>
                    {activeBatchRule?.progressionMode === "EXCEPTIONAL" ? (
                      <select
                        value={form.currentSemester}
                        onChange={(e) => updateForm("currentSemester", e.target.value)}
                        className="w-full min-h-11 px-3 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm font-mono text-foreground"
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                          <option key={s} value={String(s)}>
                            Semester {s}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="w-full min-h-11 px-3 py-2.5 rounded-xl border border-border bg-muted/40 text-sm font-mono font-bold text-foreground shadow-xs flex items-center justify-between">
                        <span>Semester {form.currentSemester}</span>
                        <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                </div>

                {/* Optional House Selection */}
                <div className="pt-2">
                  <HouseSelector
                    value={form.house}
                    onChange={(next) => updateForm("house", next ?? "")}
                  />
                </div>

                <div className="pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep1()) setStep(2);
                    }}
                    className="w-full min-h-11 flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-primary hover:opacity-90 text-primary-foreground font-bold text-xs uppercase tracking-wider transition shadow-xs cursor-pointer active:scale-[0.99]"
                  >
                    <span>Proceed to Contact Details</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="border-b border-border/50 pb-3">
                  <h2 className="text-sm font-bold text-foreground">Contact & Accommodation</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Residence details, student mobile phone, and parent contacts.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                    Campus Residence Type *
                  </label>
                  <div className="grid grid-cols-2 gap-2 p-1.5 bg-muted/40 border border-border rounded-2xl">
                    <button
                      type="button"
                      onClick={() => {
                        updateForm("residenceType", "DAY_SCHOLAR");
                        updateForm("hostelName", "");
                        updateForm("roomNumber", "");
                      }}
                      className={`flex items-center justify-center gap-2 min-h-11 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${form.residenceType === "DAY_SCHOLAR"
                        ? "bg-card text-foreground border border-border shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                      <Home className="h-3.5 w-3.5" />
                      <span>Day Scholar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateForm("residenceType", "HOSTELLER")}
                      className={`flex items-center justify-center gap-2 min-h-11 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${form.residenceType === "HOSTELLER"
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                      <Building2 className="h-3.5 w-3.5" />
                      <span>Hostel Inmate</span>
                    </button>
                  </div>
                </div>

                {form.residenceType === "HOSTELLER" && (
                  <div className="grid sm:grid-cols-2 gap-4 p-4 sm:p-5 rounded-2xl bg-primary/5 border border-primary/20">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                        Allotted {form.gender === "MALE" ? "Boys" : "Girls"} Hostel *
                      </label>
                      <div className="relative">
                        <select
                          required
                          value={form.hostelName}
                          onChange={(e) => updateForm("hostelName", e.target.value)}
                          className="w-full min-h-11 px-3.5 pr-9 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition cursor-pointer appearance-none shadow-xs"
                        >
                          <option value="">
                            {form.gender
                              ? `Select allotted ${form.gender === "MALE" ? "Boys" : "Girls"} hostel...`
                              : "Please specify gender in Step 1"}
                          </option>
                          {form.gender &&
                            HOSTEL_OPTIONS[form.gender].map((hostel) => (
                              <option key={hostel} value={hostel}>
                                {hostel}
                              </option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                        Room Number (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. B-204"
                        value={form.roomNumber}
                        onChange={(e) => updateForm("roomNumber", e.target.value)}
                        className="w-full min-h-11 px-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm font-mono text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition shadow-xs"
                      />
                    </div>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                      Student Phone Number
                    </label>
                    <div className="relative group">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                      <input
                        type="tel"
                        inputMode="numeric"
                        placeholder="10-digit mobile number"
                        value={form.phone}
                        onChange={(e) => updateForm("phone", e.target.value.replace(/\D/g, ""))}
                        className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm font-mono text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition shadow-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                      Current Residential Address
                    </label>
                    <input
                      type="text"
                      placeholder="City, District, State"
                      value={form.currentAddress}
                      onChange={(e) => updateForm("currentAddress", e.target.value)}
                      className="w-full min-h-11 px-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition shadow-xs"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                      Guardian / Parent Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ramesh Chandra"
                      value={form.guardianName}
                      onChange={(e) => updateForm("guardianName", e.target.value.replace(/[^a-zA-Z\s.]/g, ""))}
                      className="w-full min-h-11 px-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition shadow-xs"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                      Guardian Contact Phone
                    </label>
                    <div className="relative group">
                      <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                      <input
                        type="tel"
                        inputMode="numeric"
                        placeholder="Parent mobile number"
                        value={form.guardianPhone}
                        onChange={(e) => updateForm("guardianPhone", e.target.value.replace(/\D/g, ""))}
                        className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm font-mono text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition shadow-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="w-1/3 min-h-11 py-2.5 px-4 rounded-xl border border-border bg-background hover:bg-muted text-foreground font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep2()) setStep(3);
                    }}
                    className="w-2/3 min-h-11 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary hover:opacity-90 text-primary-foreground font-bold text-xs uppercase tracking-wider transition shadow-xs cursor-pointer active:scale-[0.99]"
                  >
                    <span>Continue to Security</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="border-b border-border/50 pb-3">
                  <h2 className="text-sm font-bold text-foreground">Account Protection & Emergency Health</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Configure strong encryption passwords and hospital SOS contacts.
                  </p>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                      Blood Group
                    </label>
                    <div className="relative">
                      <select
                        value={form.bloodGroup}
                        onChange={(e) => updateForm("bloodGroup", e.target.value)}
                        className="w-full min-h-11 px-3.5 pr-9 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition cursor-pointer appearance-none shadow-xs"
                      >
                        {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-", "Unknown"].map((bg) => (
                          <option key={bg}>{bg}</option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                      Priority Emergency SOS Phone *
                    </label>
                    <div className="relative group">
                      <HeartPulse className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-primary" />
                      <input
                        type="tel"
                        inputMode="numeric"
                        required
                        placeholder="SOS phone number"
                        value={form.emergencyContact}
                        onChange={(e) => updateForm("emergencyContact", e.target.value.replace(/\D/g, ""))}
                        className="w-full min-h-11 pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm font-mono text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition shadow-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                    Pre-existing Medical Considerations (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Asthma, allergies, or none"
                    value={form.medicalIssues}
                    onChange={(e) => updateForm("medicalIssues", e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition resize-none placeholder:text-muted-foreground shadow-xs"
                  />
                </div>

                <div className="p-4 sm:p-5 rounded-2xl border border-border bg-muted/20 space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap justify-between items-center gap-1.5">
                        <label className="text-xs font-bold text-foreground uppercase tracking-wider">
                          Password *
                        </label>
                        {strengthBadge && (
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${strengthBadge.color}`}>
                            {strengthBadge.label}
                          </span>
                        )}
                      </div>
                      <div className="relative group">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={form.password}
                          onChange={(e) => updateForm("password", e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full min-h-11 pl-10 pr-12 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition shadow-xs"
                        />
                        <button
                          type="button"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 h-10 w-10 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <label
                          htmlFor="confirm-password"
                          className="text-xs font-bold text-foreground uppercase tracking-wider"
                        >
                          Confirm Password *
                        </label>

                        <button
                          type="button"
                          onClick={() => {
                            const generated = generatePassword(16);

                            setForm((prev) => ({
                              ...prev,
                              password: generated,
                              confirmPassword: "",
                            }));

                            setShowPassword(true);
                            setShowConfirmPassword(false);
                          }}
                          className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[10px] font-bold text-primary bg-primary/10 hover:bg-primary/15 border border-primary/15 transition-colors cursor-pointer"
                        >
                          <RefreshCw className="h-3 w-3" />
                          <span>Generate</span>
                        </button>
                      </div>

                      <div className="relative group">
                        <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />

                        <input
                          id="confirm-password"
                          type={showConfirmPassword ? "text" : "password"}
                          value={form.confirmPassword}
                          onChange={(e) =>
                            updateForm("confirmPassword", e.target.value)
                          }
                          placeholder="••••••••••••"
                          className="w-full min-h-11 pl-10 pr-12 py-2.5 rounded-xl border border-border bg-background text-base sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition shadow-xs"
                        />

                        <button
                          type="button"
                          aria-label={
                            showConfirmPassword
                              ? "Hide confirm password"
                              : "Show confirm password"
                          }
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 h-10 w-10 flex items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                        >
                          {showConfirmPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2 pt-1">
                    <div className="grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 5].map((bar) => (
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

                    <div className="grid grid-cols-1 min-[360px]:grid-cols-2 gap-2 text-[11px] text-muted-foreground pt-1">
                      <span className={`flex items-center gap-1.5 ${pwdRules.minLength ? "text-emerald-500 font-semibold" : ""}`}>
                        {pwdRules.minLength ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        8+ characters
                      </span>
                      <span className={`flex items-center gap-1.5 ${pwdRules.hasUppercase ? "text-emerald-500 font-semibold" : ""}`}>
                        {pwdRules.hasUppercase ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        1 uppercase letter
                      </span>
                      <span className={`flex items-center gap-1.5 ${pwdRules.hasLowercase ? "text-emerald-500 font-semibold" : ""}`}>
                        {pwdRules.hasLowercase ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        1 lowercase letter
                      </span>
                      <span className={`flex items-center gap-1.5 ${pwdRules.hasNumber ? "text-emerald-500 font-semibold" : ""}`}>
                        {pwdRules.hasNumber ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        1 numeric digit
                      </span>
                      <span className={`flex items-center gap-1.5 ${pwdRules.hasSpecialChar ? "text-emerald-500 font-semibold" : ""}`}>
                        {pwdRules.hasSpecialChar ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                        1 special symbol
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="w-1/3 min-h-11 py-2.5 px-4 rounded-xl border border-border bg-background hover:bg-muted text-foreground font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (validateStep3()) setStep(4);
                    }}
                    className="w-2/3 min-h-11 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary hover:opacity-90 text-primary-foreground font-bold text-xs uppercase tracking-wider transition shadow-xs cursor-pointer active:scale-[0.99]"
                  >
                    <span>Proceed to Review & OTP</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="border-b border-border/50 pb-3">
                  <h2 className="text-sm font-bold text-foreground">Review Particulars & Confirm Identity</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Data will only be written to institutional databases once your email OTP is validated.
                  </p>
                </div>

                <div className="space-y-3.5">
                  <div className="rounded-2xl border border-border bg-muted/20 p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between border-b border-border/60 pb-2">
                      <span className="font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                        <Building2 className="h-3.5 w-3.5" />
                        Academic Profile
                      </span>
                      <button type="button" onClick={() => setStep(1)} className="font-bold text-primary hover:underline px-2 py-1">
                        Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="min-w-0"><span className="text-[10px] text-muted-foreground font-mono uppercase block">Legal Name</span><strong className="break-words">{form.fullName}</strong></div>
                      <div className="min-w-0"><span className="text-[10px] text-muted-foreground font-mono uppercase block">Email Address</span><strong className="break-all">{form.email}</strong></div>
                      <div className="min-w-0"><span className="text-[10px] text-muted-foreground font-mono uppercase block">University Reg No</span><strong className="font-mono break-all">{form.regNo}</strong></div>
                      <div className="min-w-0"><span className="text-[10px] text-muted-foreground font-mono uppercase block">Class Roll No</span><strong className="font-mono break-all">{form.rollNo}</strong></div>
                      <div className="min-w-0"><span className="text-[10px] text-muted-foreground font-mono uppercase block">Department</span><strong className="break-words">{form.department}</strong></div>
                      <div className="min-w-0"><span className="text-[10px] text-muted-foreground font-mono uppercase block">Admission Allotment</span><strong className="break-words">{form.admissionYear} · {form.admissionType} (Sem {form.currentSemester})</strong></div>
                      <div className="min-w-0"><span className="text-[10px] text-muted-foreground font-mono uppercase block">Sports House</span><strong className="break-words">{formatHouseLabel(form.house)}</strong></div>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-border bg-muted/20 p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between border-b border-border/60 pb-2">
                      <span className="font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5" />
                        Residence & Guardians
                      </span>
                      <button type="button" onClick={() => setStep(2)} className="font-bold text-primary hover:underline px-2 py-1">
                        Edit
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="min-w-0"><span className="text-[10px] text-muted-foreground font-mono uppercase block">Residence Mode</span><strong className="break-words">{form.residenceType === "HOSTELLER" ? `Hostel (${form.hostelName || "Allotted"})` : "Day Scholar"}</strong></div>
                      <div className="min-w-0"><span className="text-[10px] text-muted-foreground font-mono uppercase block">Student Contact</span><strong className="font-mono break-all">{form.phone || "Not Given"}</strong></div>
                      <div className="sm:col-span-2 min-w-0"><span className="text-[10px] text-muted-foreground font-mono uppercase block">Parent/Guardian</span><strong className="break-words">{form.guardianName || "N/A"} {form.guardianPhone ? `(${form.guardianPhone})` : ""}</strong></div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border-2 border-primary/30 bg-primary/5 p-4 sm:p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <KeyRound className="h-4 w-4 text-primary" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                        Email OTP Confirmation *
                      </h3>
                    </div>
                    {otpSent && (
                      <button
                        type="button"
                        onClick={handleRequestOtp}
                        disabled={otpLoading}
                        className="inline-flex items-center gap-1 min-h-9 px-2 text-[11px] font-bold text-primary hover:underline cursor-pointer"
                      >
                        <RefreshCw className={`h-3 w-3 ${otpLoading ? "animate-spin" : ""}`} />
                        <span>Resend Code</span>
                      </button>
                    )}
                  </div>

                  {!otpSent ? (
                    <div className="space-y-3">
                      <p className="text-xs text-muted-foreground leading-relaxed break-words">
                        To protect institutional enrollment integrity, click below to dispatch a 6-character alphanumeric verification code to <strong className="break-all">{form.email}</strong>.
                      </p>
                      <button
                        type="button"
                        onClick={handleRequestOtp}
                        disabled={otpLoading}
                        className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs uppercase tracking-wider shadow-xs hover:opacity-90 transition cursor-pointer"
                      >
                        {otpLoading && <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />}
                        <span className="break-all">Send OTP to {form.email}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-xs text-muted-foreground break-words">
                        Enter the 6-character code (letters &amp; numbers) sent to <strong className="break-all">{form.email}</strong>:
                      </p>
                      <input
                        type="text"
                        inputMode="text"
                        autoCapitalize="characters"
                        autoCorrect="off"
                        autoComplete="one-time-code"
                        maxLength={6}
                        placeholder="A7K9M2"
                        value={enteredOtp}
                        onChange={(e) => setEnteredOtp(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
                        className="w-full sm:w-52 min-h-11 text-center tracking-[8px] font-mono text-xl uppercase py-2 px-3 rounded-xl border-2 border-primary/40 bg-background text-foreground focus:border-primary focus:outline-none transition shadow-xs"
                      />
                    </div>
                  )}
                </div>

                {/* Independent WhatsApp Phone OTP Verification (only when phone is provided) */}
                {form.phone.trim() ? (
                  <div
                    className={`rounded-2xl border-2 p-4 sm:p-5 space-y-4 ${
                      phoneVerified
                        ? "border-emerald-500/40 bg-emerald-500/5"
                        : waStatus.whatsappAvailable || waStatus.mode === "REQUIRED"
                          ? "border-amber-500/35 bg-amber-500/5"
                          : "border-border bg-muted/25"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-primary" />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                          WhatsApp Phone Verification{" "}
                          {phoneVerified
                            ? "(Verified)"
                            : waStatus.whatsappAvailable || waStatus.mode === "REQUIRED"
                              ? "*"
                              : "(Optional — Currently Unavailable)"}
                        </h3>
                      </div>

                      {!phoneVerified && (
                        <button
                          type="button"
                          onClick={checkWhatsAppStatus}
                          disabled={waStatus.loading}
                          className="inline-flex items-center gap-1 min-h-9 px-2 text-[11px] font-bold text-primary hover:underline cursor-pointer"
                        >
                          <RefreshCw className={`h-3 w-3 ${waStatus.loading ? "animate-spin" : ""}`} />
                          <span>Check Status</span>
                        </button>
                      )}
                    </div>

                    {phoneVerified ? (
                      <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                        <span>
                          {form.phone} has been verified via WhatsApp.
                        </span>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {waStatus.loading
                            ? "Checking WhatsApp verification service availability..."
                            : waStatus.whatsappAvailable
                              ? `WhatsApp verification is active. Please verify ${form.phone} before submitting.`
                              : waStatus.mode === "REQUIRED"
                                ? "WhatsApp verification is mandatory for phone numbers right now, but the service is currently unavailable. Please retry in a moment or remove the phone number in Step 2."
                                : "WhatsApp verification is temporarily unavailable. You may proceed after verifying your email — your phone number will be saved as Unverified."}
                        </p>

                        {!phoneOtpSent ? (
                          <button
                            type="button"
                            onClick={handleRequestPhoneOtp}
                            disabled={phoneOtpLoading || waStatus.loading}
                            className="w-full sm:w-auto min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-primary/40 bg-background text-foreground font-bold text-xs uppercase tracking-wider hover:bg-primary/5 transition cursor-pointer disabled:opacity-50"
                          >
                            {phoneOtpLoading && <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />}
                            <span>Send WhatsApp OTP to {form.phone}</span>
                          </button>
                        ) : (
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                            <input
                              type="text"
                              inputMode="text"
                              autoCapitalize="characters"
                              autoCorrect="off"
                              autoComplete="one-time-code"
                              maxLength={6}
                              placeholder="A7K9M2"
                              value={enteredPhoneOtp}
                              onChange={(e) => setEnteredPhoneOtp(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6))}
                              className="w-full sm:w-48 min-h-11 text-center tracking-[8px] font-mono text-xl uppercase py-2 px-3 rounded-xl border-2 border-primary/40 bg-background text-foreground focus:border-primary focus:outline-none transition shadow-xs"
                            />
                            <button
                              type="button"
                              onClick={handleVerifyPhoneOtp}
                              disabled={phoneOtpVerifying || enteredPhoneOtp.length !== 6}
                              className="min-h-11 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs uppercase tracking-wider hover:opacity-90 disabled:opacity-50 cursor-pointer"
                            >
                              {phoneOtpVerifying && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                              <span>Verify Phone</span>
                            </button>
                            <button
                              type="button"
                              onClick={handleRequestPhoneOtp}
                              disabled={phoneOtpLoading}
                              className="min-h-11 px-3 text-[11px] font-bold text-primary hover:underline cursor-pointer"
                            >
                              Resend
                            </button>
                          </div>
                        )}

                        {phoneStatusNote ? (
                          <p
                            className={`text-xs font-medium ${
                              phoneStatusNote.type === "error"
                                ? "text-destructive"
                                : phoneStatusNote.type === "success"
                                  ? "text-emerald-600 dark:text-emerald-400"
                                  : "text-muted-foreground"
                            }`}
                          >
                            {phoneStatusNote.text}
                          </p>
                        ) : null}
                      </div>
                    )}
                  </div>
                ) : null}

                <div className="flex items-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="w-1/3 min-h-11 py-2.5 px-4 rounded-xl border border-border bg-background hover:bg-muted text-foreground font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={handleFinalSubmit}
                    disabled={loading || !otpSent || enteredOtp.length !== 6}
                    className="w-2/3 min-h-11 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-primary hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground font-bold text-xs uppercase tracking-wider transition shadow-xs cursor-pointer active:scale-[0.99]"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <>
                        <ShieldCheck className="h-4 w-4" />
                        <span>Verify & Complete Registration</span>
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Already registered on the platform?{" "}
          <Link href="/student/login" className="text-primary hover:underline font-bold">
            Sign in to your account
          </Link>
        </p>
      </div>

      {pendingCaptcha && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Security Verification"
        >
          <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-4 text-center">
            <div className="space-y-1">
              <h2 className="font-serif text-lg font-bold text-foreground">
                Security Verification
              </h2>
              <p className="text-xs text-muted-foreground">
                Complete this quick check to continue.
              </p>
            </div>
            <TurnstileWidget
              key={`${pendingCaptcha.action}:${pendingCaptcha.nonce}`}
              action={pendingCaptcha.action}
              onTokenChange={(tok) => {
                if (tok) resolveCaptcha(tok);
              }}
            />
            <button
              type="button"
              onClick={() => resolveCaptcha(null)}
              className="w-full rounded-xl border border-border bg-background py-2 text-xs font-semibold text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { TurnstileWidget } from "@/components/security/TurnstileWidget";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { BackToHome } from "@/components/navigation/BackToHome";
import {
  PhoneCall,
  ShieldAlert,
  Flame,
  Stethoscope,
  Send,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Mail,
  Clock,
  Loader2,
  Building2,
  ExternalLink,
  ChevronDown,
  Navigation,
  User,
} from "lucide-react";

const contactSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  department: z.string().min(1, "Please select an inquiry division"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type ContactFormData = z.infer<typeof contactSchema>;

export interface DepartmentOption {
  code: string;
  name: string;
}

export interface EmergencyHelpline {
  title: string;
  number: string;
  type: "security" | "medical" | "fire" | "women";
}

interface Props {
  departments: DepartmentOption[];
  emergencyHelplines?: EmergencyHelpline[];
  securityStatusText?: string;
  campusAddress?: string;
  officeHours?: string;
  officialEmail?: string;
  mapEmbedUrl?: string;
  coordinatesText?: string;
}

export function ContactClientView({
  departments,
  emergencyHelplines = [],
  securityStatusText,
  campusAddress,
  officeHours,
  officialEmail,
  mapEmbedUrl,
  coordinatesText,
}: Props) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactFormData) => {
    setStatus("loading");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ...data, turnstileToken }),
      });

      const result = await response.json();

      if (!response.ok) {
        setTurnstileReset((n) => n + 1);
        throw new Error(result.message || "Failed to submit inquiry.");
      }

      setStatus("success");
      setStatusMessage(result.message || "Your inquiry has been recorded.");
      setTurnstileReset((n) => n + 1);
      reset();
    } catch (err: unknown) {
      setStatus("error");
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to send message. Please contact the administrative desk directly.";
      setStatusMessage(errorMessage);
    }
  };

  const getBadgeAndIcon = (type: string) => {
    switch (type) {
      case "security":
        return {
          icon: ShieldAlert,
          badge: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
        };
      case "medical":
        return {
          icon: Stethoscope,
          badge: "text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20",
        };
      case "fire":
        return {
          icon: Flame,
          badge: "text-orange-600 dark:text-orange-400 bg-orange-500/10 border-orange-500/20",
        };
      case "women":
        return {
          icon: User,
          badge: "text-orange-600 dark:text-orange-400 bg-orange-500/10 border-orange-500/20",
        };
      default:
        return {
          icon: PhoneCall,
          badge: "text-primary bg-primary/10 border-primary/20",
        };
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* ── 1. Unified Institutional Header ── */}
      <header className="border-b border-border bg-gradient-to-b from-muted/40 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <BackToHome currentPage="Contact & Public Helplines" />

          <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  <Building2 className="h-3 w-3" />
                  Institutional Inquiries
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-md border border-emerald-500/20">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  DESK_ONLINE
                </span>
                <span className="text-xs text-muted-foreground font-mono">
                  GEC Kishanganj Response Hub
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
                Campus Contact &amp; Public Response Desk
              </h1>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                Contact an academic department or campus office, or find the appropriate emergency helpline.
              </p>
            </div>

            {officeHours && (
              <div className="flex items-center gap-2 self-start md:self-auto px-3.5 py-2 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-xs">
                <Clock className="h-4 w-4 text-primary shrink-0" />
                <span>Office: <strong>{officeHours}</strong></span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── 2. Content Layout ── */}
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-10">
        {/* Priority Emergency Helplines */}
        {emergencyHelplines.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2.5">
            <h2 className="text-xs sm:text-sm font-bold tracking-tight text-foreground flex items-center gap-2 min-w-0">
              <ShieldAlert className="h-4 w-4 text-destructive shrink-0" />
              <span>Priority Campus Emergency Helplines</span>
            </h2>
            <span className="text-[10px] font-mono text-muted-foreground uppercase shrink-0">Campus_Dispatch</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {emergencyHelplines.map((line, idx) => {
              const { icon: Icon, badge } = getBadgeAndIcon(line.type);
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-border bg-card p-4 shadow-xs hover:border-primary/40 transition-colors flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${badge}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground truncate">{line.title}</p>
                      <p className="text-[11px] text-muted-foreground">Direct Dial</p>
                    </div>
                  </div>

                  <a
                    href={`tel:${line.number}`}
                    className="inline-flex min-h-11 sm:min-h-9 items-center justify-center rounded-xl border border-border bg-muted/20 py-2 text-xs font-mono font-bold text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors cursor-pointer"
                  >
                    {line.number}
                  </a>
                </div>
              );
            })}
          </div>
        </section>
        )}

        {/* 7:5 Proportional Grid: Inquiry Form vs Contacts & Map */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Inquiry Form (7 Columns) */}
          <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-4 sm:p-7 shadow-xs space-y-5">
            <div className="border-b border-border pb-3.5">
              <h2 className="text-base sm:text-lg font-bold text-foreground tracking-tight">
                Submit an Official Inquiry
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Your inquiry will be recorded and assigned a tracking number after submission.
              </p>
            </div>

            {status === "success" && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}

            {status === "error" && (
              <div className="flex items-center gap-2 rounded-xl bg-destructive/10 border border-destructive/20 p-3 text-xs font-medium text-destructive">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-muted-foreground">
                    Full Name *
                  </label>
                  <input
                    {...register("fullName")}
                    placeholder="e.g., Rohit Kumar"
                    className="w-full min-h-11 sm:min-h-10 rounded-xl border border-border bg-background px-3.5 py-2.5 text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors"
                  />
                  {errors.fullName && (
                    <p className="text-[11px] text-destructive">{errors.fullName.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-muted-foreground">
                    Email Address *
                  </label>
                  <input
                    {...register("email")}
                    type="email"
                    placeholder="rohit@example.com"
                    className="w-full min-h-11 sm:min-h-10 rounded-xl border border-border bg-background px-3.5 py-2.5 text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors"
                  />
                  {errors.email && (
                    <p className="text-[11px] text-destructive">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-muted-foreground">
                    Inquiry Division / Category *
                  </label>
                  <div className="relative">
                    <select
                      {...register("department")}
                      className="w-full min-h-11 sm:min-h-10 appearance-none rounded-xl border border-border bg-background px-3.5 py-2.5 pr-9 text-base sm:text-xs text-foreground focus:border-primary focus:outline-none transition-colors cursor-pointer"
                    >
                      <option value="" className="text-muted-foreground">
                        Select a department or office
                      </option>

                      <optgroup label="Residential & Dining (Hostel/Mess)">
                        <option value="HOSTEL">Hostel Office (Allotment, Seat Vacancy)</option>
                        <option value="MESS">Mess Committee (Dining, Diet, Food Plans)</option>
                      </optgroup>

                      <optgroup label="Central Administration & Accounts">
                        <option value="Admin">Registrar &amp; Academic Affairs (Admissions)</option>
                        <option value="ACCOUNTS">Accounts &amp; Billing (Tuition, Dues, Fees)</option>
                        <option value="LIBRARY">Central Library Desk</option>
                      </optgroup>

                      {/* Live Dynamic Engineering Departments from DB */}
                      {departments.length > 0 && (
                        <optgroup label="Academic Departments">
                          {departments.map((dept) => (
                            <option key={dept.code} value={dept.code}>
                              {dept.name} ({dept.code})
                            </option>
                          ))}
                        </optgroup>
                      )}
                    </select>

                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      <ChevronDown className="h-3.5 w-3.5" />
                    </div>
                  </div>
                  {errors.department && (
                    <p className="text-[11px] text-destructive">{errors.department.message}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-muted-foreground">
                    Subject Line *
                  </label>
                  <input
                    {...register("subject")}
                    placeholder="e.g., 1st Year Boys Hostel allotment status"
                    className="w-full min-h-11 sm:min-h-10 rounded-xl border border-border bg-background px-3.5 py-2.5 text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors"
                  />
                  {errors.subject && (
                    <p className="text-[11px] text-destructive">{errors.subject.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-muted-foreground">
                  Inquiry Details *
                </label>
                <textarea
                  {...register("message")}
                  rows={4}
                  placeholder="State your query clearly. If asking about admission, hostel allotment, or fees, mention your application or roll number if available..."
                  className="w-full rounded-xl border border-border bg-background p-3 text-base sm:text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none transition-colors resize-none"
                />
                {errors.message && (
                  <p className="text-[11px] text-destructive">{errors.message.message}</p>
                )}
              </div>

              <TurnstileWidget
                action="contact_submit"
                onTokenChange={setTurnstileToken}
                resetSignal={turnstileReset}
              />

              <div className="pt-2 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="w-full sm:w-auto min-h-11 sm:min-h-10 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
                >
                  {status === "loading" ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Transmitting Query...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      <span>Submit Inquiry</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Right Column: Administrative Contacts & Map (5 Columns) */}
          {(campusAddress || officeHours || officialEmail || mapEmbedUrl || coordinatesText || securityStatusText) && (
          <aside className="lg:col-span-5 space-y-6">
            {/* Campus Info Card */}
            {(campusAddress || officeHours || officialEmail) && (
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-border">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <Building2 className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Central Administrative Block
                  </h3>
                  <p className="text-[11px] text-muted-foreground">Office hours &amp; communications</p>
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-muted-foreground">
                {campusAddress && (
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3 space-y-1">
                  <div className="flex items-center gap-2 text-foreground font-bold">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    <span>Campus Location</span>
                  </div>
                  <span className="text-[11px] block leading-relaxed">
                    {campusAddress}
                  </span>
                </div>
                )}

                {officeHours && (
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3 space-y-1">
                  <div className="flex items-center gap-2 text-foreground font-bold">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    <span>Working Hours</span>
                  </div>
                  <span className="text-[11px] block leading-relaxed">
                    {officeHours}
                  </span>
                </div>
                )}

                {officialEmail && (
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3 space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-foreground font-bold">
                    <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>Official Inquiries</span>
                  </div>
                  <span className="text-[11px] font-mono block text-foreground break-all">
                    {officialEmail}
                  </span>
                </div>
                )}
              </div>
            </div>
            )}

            {/* Medium Location Map Card */}
            {(mapEmbedUrl || coordinatesText || securityStatusText) && (
            <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border">
                <div className="flex items-center gap-2 text-foreground text-xs font-bold">
                  <Navigation className="h-4 w-4 text-primary shrink-0" />
                  <span>Campus Geographic Location</span>
                </div>

                {campusAddress && (
                <a
                  href={`https://maps.google.com/?q=${encodeURIComponent(campusAddress)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1 text-[11px] font-semibold text-primary hover:underline cursor-pointer"
                >
                  <span>Get Directions</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
                )}
              </div>

              {mapEmbedUrl && (
              <div className="relative w-full h-60 sm:h-64 lg:h-72 rounded-xl overflow-hidden border border-border bg-muted/30 shadow-inner">
                <iframe
                  title="Govt. Engineering College Kishanganj Location"
                  src={mapEmbedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="w-full h-full dark:invert dark:hue-rotate-180 dark:contrast-[0.88] dark:opacity-85"
                />
              </div>
              )}

              {(coordinatesText || securityStatusText) && (
              <div className="pt-1 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-muted-foreground">
                {coordinatesText ? <span>{coordinatesText}</span> : <span />}
                {securityStatusText && (
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                  {securityStatusText}
                </span>
                )}
              </div>
              )}
            </div>
            )}
          </aside>
          )}
        </section>
      </main>
    </div>
  );
}

export default ContactClientView;
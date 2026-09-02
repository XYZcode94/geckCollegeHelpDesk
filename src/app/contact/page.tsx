"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import BackToHome from "@/components/navigation/BackToHome";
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
} from "lucide-react";

const contactSchema = z.object({
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  department: z.string().min(1, "Please select a department"),
  subject: z.string().min(5, "Subject must be at least 5 characters"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState("");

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
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to submit inquiry.");
      }

      setStatus("success");
      setStatusMessage(result.message || "Your inquiry has been recorded and routed.");
      reset();
    } catch (err: unknown) {
      setStatus("error");
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Failed to send message. Please contact the admissions desk directly.";
      setStatusMessage(errorMessage);
    }
  };

  const emergencyHelplines = [
    {
      title: "Campus Security",
      number: "+91 1800-001-9911",
      icon: ShieldAlert,
      badge: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20",
    },
    {
      title: "Medical Emergency",
      number: "+91 1800-001-9912",
      icon: Stethoscope,
      badge: "text-red-600 dark:text-red-400 bg-red-500/10 border-red-500/20",
    },
    {
      title: "Fire Safety",
      number: "+91 1800-001-9913",
      icon: Flame,
      badge: "text-orange-600 dark:text-orange-400 bg-orange-500/10 border-orange-500/20",
    },
    {
      title: "Anti-Ragging / Women Cell",
      number: "+91 1800-001-9914",
      icon: PhoneCall,
      badge: "text-primary bg-primary/10 border-primary/20",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 transition-colors duration-200">
      
      {/* Standard Header */}
      <header className="border-b border-border bg-card/60 backdrop-blur-md py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <BackToHome currentPage="Contact & Helplines" className="mb-4" />
            <div className="flex items-center gap-2 text-[11px] font-mono font-semibold text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>DESK_ONLINE</span>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-primary uppercase tracking-wider">
                <Building2 className="h-3.5 w-3.5" />
                <span>Support & Grievance Directory</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
                Contact & Response Desk
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
                Dispatch official inquiries to branch departments, schedule administrative reviews, or connect directly with round-the-clock safety dispatchers.
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-8">
        
        {/* Priority Emergency Helplines */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs sm:text-sm font-bold tracking-tight text-foreground flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-destructive" />
              <span>Priority Response Contacts (24/7)</span>
            </h2>
            <span className="text-[10px] font-mono text-muted-foreground uppercase">Toll_Free_Emergency</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {emergencyHelplines.map((line, idx) => {
              const Icon = line.icon;
              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-border bg-card p-4 shadow-2xs hover:border-primary/40 transition-colors flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${line.badge}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground truncate">{line.title}</p>
                      <p className="text-[11px] text-muted-foreground">Emergency Dispatch</p>
                    </div>
                  </div>

                  <a
                    href={`tel:${line.number}`}
                    className="inline-flex items-center justify-center rounded-xl border border-border/80 bg-muted/20 py-2 text-xs font-mono font-bold text-foreground hover:bg-muted/40 hover:text-primary transition-colors"
                  >
                    {line.number}
                  </a>
                </div>
              );
            })}
          </div>
        </section>

        {/* Proportional 7:5 Grid Structure */}
        <section className="flex flex-col lg:flex-row items-start gap-6 w-full">
          
          {/* Left Panel (7-Share: 58.333% width) */}
          <div className="w-full lg:w-[58.333%] rounded-2xl border border-border bg-card p-5 sm:p-7 shadow-2xs space-y-6">
            <div className="border-b border-border pb-4">
              <h2 className="text-base sm:text-lg font-bold text-foreground tracking-tight">
                Submit an Official Inquiry
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Submissions are logged into the departmental ticketing queue for academic tracking.
              </p>
            </div>

            {status === "success" && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-3.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{statusMessage}</span>
              </div>
            )}

            {status === "error" && (
              <div className="flex items-center gap-2 rounded-xl bg-destructive/10 border border-destructive/20 p-3.5 text-xs font-medium text-destructive">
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
                    placeholder="e.g., Alex Johnson"
                    className="w-full rounded-xl border border-border bg-muted/20 px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none transition-colors"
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
                    placeholder="alex@example.com"
                    className="w-full rounded-xl border border-border bg-muted/20 px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none transition-colors"
                  />
                  {errors.email && (
                    <p className="text-[11px] text-destructive">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-muted-foreground">
                    Target Department *
                  </label>
                  <div className="relative">
                    <select
                      {...register("department")}
                      className="w-full appearance-none rounded-xl border border-border bg-card px-3.5 py-2.5 pr-9 text-xs text-foreground focus:border-primary focus:outline-none transition-colors cursor-pointer"
                    >
                      <option value="" className="bg-card text-muted-foreground">
                        Select Department
                      </option>
                      <option value="CSE" className="bg-card text-foreground">
                        Computer Science & Engineering
                      </option>
                      <option value="AIML" className="bg-card text-foreground">
                        AI & Machine Learning
                      </option>
                      <option value="ECE" className="bg-card text-foreground">
                        Electronics & Communication
                      </option>
                      <option value="EE" className="bg-card text-foreground">
                        Electrical Engineering
                      </option>
                      <option value="MECH" className="bg-card text-foreground">
                        Mechanical Engineering
                      </option>
                      <option value="Civil" className="bg-card text-foreground">
                        Civil Engineering
                      </option>
                      <option value="Admin" className="bg-card text-foreground">
                        Registrar & Academic Affairs
                      </option>
                    </select>

                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                        <path
                          fillRule="evenodd"
                          d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                          clipRule="evenodd"
                        />
                      </svg>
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
                    placeholder="e.g., Lab verification request"
                    className="w-full rounded-xl border border-border bg-muted/20 px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none transition-colors"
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
                  placeholder="Provide registration number, relevant semester, or detailed inquiry description..."
                  className="w-full rounded-xl border border-border bg-muted/20 p-3.5 text-xs text-foreground placeholder:text-muted-foreground/50 focus:border-primary focus:outline-none transition-colors resize-none"
                />
                {errors.message && (
                  <p className="text-[11px] text-destructive">{errors.message.message}</p>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow-2xs hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
                >
                  {status === "loading" ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Transmitting Ticket...</span>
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

          {/* Right Panel (5-Share: 41.666% width) */}
          <aside className="w-full lg:w-[41.666%] space-y-6">
            
            {/* Campus Info Card */}
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-border">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <Building2 className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-foreground">
                    Central Administrative Desk
                  </h3>
                  <p className="text-[11px] text-muted-foreground">Office hours & communications</p>
                </div>
              </div>

              <div className="space-y-3.5 text-xs text-muted-foreground">
                <div className="rounded-xl border border-border/80 bg-muted/20 p-3 space-y-1">
                  <div className="flex items-center gap-2 text-foreground font-bold">
                    <MapPin className="h-3.5 w-3.5 text-primary" />
                    <span>Campus Location</span>
                  </div>
                  <span className="text-[11px] block leading-relaxed">
                    Govt. Engineering College Kishanganj, Mahesh Bathna, Bihar 855107
                  </span>
                </div>

                <div className="rounded-xl border border-border/80 bg-muted/20 p-3 space-y-1">
                  <div className="flex items-center gap-2 text-foreground font-bold">
                    <Clock className="h-3.5 w-3.5 text-primary" />
                    <span>Working Hours</span>
                  </div>
                  <span className="text-[11px] block leading-relaxed">
                    Monday to Friday: 09:00 AM – 05:00 PM IST (Excludes State Holidays)
                  </span>
                </div>

                <div className="rounded-xl border border-border/80 bg-muted/20 p-3 space-y-1">
                  <div className="flex items-center gap-2 text-foreground font-bold">
                    <Mail className="h-3.5 w-3.5 text-primary" />
                    <span>General Correspondence</span>
                  </div>
                  <span className="text-[11px] font-mono block text-foreground">
                    registrar@geckishanganj.ac.in
                  </span>
                </div>
              </div>
            </div>

            {/* Google Map Interactive Location Card */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-2xs space-y-3 transition-colors">
              <div className="flex items-center justify-between pb-2 border-b border-border">
                <div className="flex items-center gap-2 text-foreground text-xs font-bold">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>Campus Geographic Location</span>
                </div>
                
                <a
                  href="https://maps.google.com/?q=Govt.+Engineering+College+Kishanganj,+Mahesh+Bathna,+Bihar+855107"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                >
                  <span>Open Maps</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              {/* Embedded Map Frame */}
              <div className="relative w-full h-48 sm:h-56 rounded-xl overflow-hidden border border-border/70 bg-muted/30">
                <iframe
                  title="Govt. Engineering College Kishanganj Location"
                  src="https://www.google.com/maps/embed?pb=!1m23!1m12!1m3!1d1437.6418373423169!2d87.93937334607423!3d26.149184238629875!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!4m8!3e6!4m0!4m5!1s0x39e511d49252272f%3A0x3b19e1b5f2bf4a28!2sGovt.%20Engineering%20College%20Kishanganj%2C%204WXQ%2BHJX%2C%20Mahesh%20Bathna%2C%20Bihar%20855107!3m2!1d26.148946!2d87.9390651!5e1!3m2!1sen!2sin!4v1788386057794!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={false}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  className="w-full h-full dark:invert dark:hue-rotate-180 dark:contrast-[0.88] dark:opacity-85 transition-all"
                />
              </div>

              {/* Navigation Meta Footer */}
              <div className="pt-1 flex items-center justify-between text-[10px] font-mono text-muted-foreground">
                <span>LAT/LONG: 26.1489° N, 87.9391° E</span>
                <span className="text-emerald-500 font-semibold">CAMPUS_GATE_OPEN</span>
              </div>
            </div>

          </aside>

        </section>

      </main>
    </div>
  );
}
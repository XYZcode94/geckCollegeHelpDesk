"use client";

import React, { useState } from "react";
import Link from "next/link";
import { BackToHome } from "@/components/navigation/BackToHome";
import {
  FileText,
  CheckCircle2,
  Calendar,
  CreditCard,
  Building,
  Phone,
  HelpCircle,
  Clock,
  Sparkles,
  Download,
  AlertCircle,
  FileCheck2,
  ExternalLink,
  ChevronRight,
  ShieldCheck
} from "lucide-react";

export default function AdmissionHelpPage() {
  const [activeTab, setActiveTab] = useState<"steps" | "docs" | "fees">("steps");

  const requiredDocuments = [
    { title: "Seat Allotment Letter", desc: "Original provisional allotment printout from state counseling board (BCECEB / UGEAC)." },
    { title: "Class 10th (Secondary) Certificate", desc: "Original marksheet and admit card for proof of date of birth." },
    { title: "Class 12th (Senior Secondary) Marksheet", desc: "Physics, Mathematics, and Chemistry/Technical subjects verification." },
    { title: "Entrance Exam Scorecard & Admit Card", desc: "Original JEE (Main) / BCECE scorecard and admit card printouts." },
    { title: "Category & Domicile Certificate", desc: "Competent authority certificate for caste reservation and state domicile." },
    { title: "Character & Transfer Certificate", desc: "Original CLC/TC and Character Certificate issued by head of previous institution." },
    { title: "Medical Fitness Certificate", desc: "Issued by registered Medical Practitioner (MBBS or higher)." },
    { title: "Recent Passport Photographs", desc: "6 recent passport size colored photographs matching the admit card." },
  ];

  const steps = [
    {
      step: "01",
      title: "Physical Reporting & Entry",
      time: "09:30 AM – 04:00 PM",
      desc: "Report to Main Academic Block with your provisional seat allotment slip and valid government photo identity proof.",
    },
    {
      step: "02",
      title: "Document Verification Desk",
      time: "Branch Counter Allotment",
      desc: "Present 2 sets of self-attested photocopies along with original documents for scrutiny at your designated department desk.",
    },
    {
      step: "03",
      title: "Institutional Fee Challan",
      time: "Accounts Desk Verification",
      desc: "Deposit college tuition and caution fees through the designated online payment portal or on-campus SBI extension counter.",
    },
    {
      step: "04",
      title: "Final Enrollment Confirmation",
      time: "Registrar Desk Signoff",
      desc: "Obtain your official Student Registration Number (SRN), submit the anti-ragging undertaking, and receive your temporary campus ID slip.",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      
      {/* ── 1. Unified Institutional Header ── */}
      <header className="border-b border-border bg-gradient-to-b from-muted/40 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <BackToHome currentPage="Admissions & Reporting" />

          <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  <Sparkles className="h-3 w-3" />
                  Academic Session 2026–2027
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-muted border border-border px-2 py-0.5 text-xs font-medium text-muted-foreground font-mono">
                  B.Tech Four-Year Program
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-3 w-3" /> AICTE Approved Verification
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
                Admission & Verification Helpdesk
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                Official institutional instructions for newly allotted engineering candidates, document scrutiny checklists, fee payment schedules, and physical counseling guidelines.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto px-3.5 py-2 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-xs">
              <Building className="h-4 w-4 text-primary shrink-0" />
              <span>Reporting Venue: <strong>Central Auditorium, GEC Kishanganj</strong></span>
            </div>
          </div>

        </div>
      </header>

      {/* ── 2. Content Navigation Tabs ── */}
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-8">
        
        <div className="flex items-center gap-1.5 p-1.5 rounded-2xl border border-border bg-card w-fit max-w-full overflow-x-auto shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab("steps")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "steps"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            <span>Reporting Procedure</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("docs")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "docs"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <FileCheck2 className="h-3.5 w-3.5" />
            <span>Document Checklist</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("fees")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === "fees"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <CreditCard className="h-3.5 w-3.5" />
            <span>Fee Structure & Payment</span>
          </button>
        </div>

        {/* ── Tab 1: Steps ── */}
        {activeTab === "steps" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {steps.map((item, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs flex flex-col justify-between hover:border-primary/40 hover:shadow-md transition-all group"
                >
                  <div>
                    <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
                      <span className="font-mono text-2xl font-black text-primary group-hover:scale-105 transition-transform">
                        {item.step}
                      </span>
                      <span className="text-[10px] font-mono font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded border border-border">
                        {item.time}
                      </span>
                    </div>

                    <h2 className="text-sm sm:text-base font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                      {item.title}
                    </h2>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 sm:p-5 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-300">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
              <div className="space-y-1">
                <span className="font-bold block">Important Candidate Notice:</span>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Failure to report physically during your allotted counseling round dates will automatically lead to the cancellation of the allotted seat. Ensure all original certificates and two sets of self-attested photocopies are brought on day one.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── Tab 2: Document Checklist ── */}
        {activeTab === "docs" && (
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
              <div>
                <h2 className="text-base font-bold text-foreground">
                  Verification Records (Original + 2 Self-Attested Sets)
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Arrange all certificates sequentially in a single folder before proceeding to the scrutiny counter.
                </p>
              </div>
              <span className="text-xs font-mono text-muted-foreground bg-muted px-2.5 py-1 rounded-lg border border-border self-start sm:self-auto">
                Total Required: 8 Records
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {requiredDocuments.map((doc, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded-xl border border-border bg-muted/20 hover:border-primary/30 transition-colors"
                >
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-xs font-bold text-foreground">{doc.title}</h3>
                    <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{doc.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Tab 3: Fee Structure ── */}
        {activeTab === "fees" && (
          <div className="rounded-2xl border border-border bg-card p-5 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
              <div>
                <h2 className="text-base font-bold text-foreground">
                  B.Tech First-Year Institutional Fee Matrix
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Approved fee rates as per Department of Science, Technology & Technical Education, Govt. of Bihar.
                </p>
              </div>
              <span className="text-[11px] font-mono text-muted-foreground bg-muted px-2.5 py-1 rounded-lg border border-border self-start sm:self-auto">
                Session 2026–27
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-border bg-muted/40 text-muted-foreground uppercase text-[10px] font-bold tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Fee Component</th>
                    <th className="py-3 px-4">General / BC / EBC (INR)</th>
                    <th className="py-3 px-4">SC / ST / TFW (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-foreground">
                  <tr className="hover:bg-muted/20 transition-colors">
                    <td className="py-3 px-4 font-medium">Tuition Fee (Per Semester)</td>
                    <td className="py-3 px-4 font-mono font-semibold">₹ 28,000</td>
                    <td className="py-3 px-4 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      ₹ 0 (Waived)
                    </td>
                  </tr>
                  <tr className="hover:bg-muted/20 transition-colors">
                    <td className="py-3 px-4 font-medium">Development & Laboratory Fund</td>
                    <td className="py-3 px-4 font-mono font-semibold">₹ 6,500</td>
                    <td className="py-3 px-4 font-mono font-semibold">₹ 6,500</td>
                  </tr>
                  <tr className="hover:bg-muted/20 transition-colors">
                    <td className="py-3 px-4 font-medium">One-Time Caution Money (Refundable)</td>
                    <td className="py-3 px-4 font-mono font-semibold">₹ 5,000</td>
                    <td className="py-3 px-4 font-mono font-semibold">₹ 5,000</td>
                  </tr>
                  <tr className="font-bold text-foreground bg-primary/5 border-t-2 border-primary/20">
                    <td className="py-3.5 px-4">Total Payable at Physical Reporting</td>
                    <td className="py-3.5 px-4 font-mono text-primary text-sm">₹ 39,500</td>
                    <td className="py-3.5 px-4 font-mono text-primary text-sm">₹ 11,500</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-muted-foreground pt-1">
              <CreditCard className="h-3.5 w-3.5 text-primary shrink-0" />
              <span>Hostel charges and mess dues are deposited separately upon room allotment at the residential desk.</span>
            </div>
          </div>
        )}

        {/* ── 3. Helpdesk Contact Banner ── */}
        <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-foreground">Need Reporting or Transportation Assistance?</h3>
            <p className="text-xs text-muted-foreground">
              The admission nodal officer and student guidance desk are available in the Administrative Block from 09:00 AM to 05:00 PM.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-xs font-bold text-primary-foreground hover:opacity-90 transition-all shadow-xs shrink-0"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>Contact Admission Committee</span>
          </Link>
        </section>

      </main>
    </div>
  );
}
"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  FileText,
  CheckCircle2,
  AlertCircle,
  Download,
  Calendar,
  CreditCard,
  Building,
  Phone,
  HelpCircle,
  Clock,
  ArrowLeft,
  Sparkles
} from "lucide-react";

export default function AdmissionHelpPage() {
  const [activeTab, setActiveTab] = useState<"steps" | "docs" | "fees">("steps");

  const requiredDocuments = [
    { title: "Seat Allotment Letter", desc: "Original provisional allotment printout from state counseling board" },
    { title: "Class 10th (Secondary) Certificate", desc: "Proof of date of birth and secondary examination marksheet" },
    { title: "Class 12th (Senior Secondary) Marksheet", desc: "Physics, Mathematics, and Chemistry/Technical subjects verification" },
    { title: "Entrance Exam Scorecard", desc: "Original scorecard of State JEE / CET examination" },
    { title: "Category & Domicile Certificate", desc: "Competent authority certificate for reservation and state domicile" },
    { title: "Medical Fitness Certificate", desc: "Issued by registered Medical Practitioner (Format downloadable below)" },
    { title: "Passport Photographs", desc: "6 recent passport size colored photographs with light background" },
  ];

  const steps = [
    {
      step: "01",
      title: "Physical Reporting & Entry",
      desc: "Report to Main Auditorium between 09:30 AM to 04:00 PM along with your provisional allotment slip.",
    },
    {
      step: "02",
      title: "Document Verification Desk",
      desc: "Present 2 sets of self-attested photocopies along with original documents for verification at your allocated branch counter.",
    },
    {
      step: "03",
      title: "Institutional Fee Challan",
      desc: "Deposit college tuition and caution fees through the designated online payment portal or on-campus bank extension counter.",
    },
    {
      step: "04",
      title: "Final Enrollment Confirmation",
      desc: "Obtain your official Student Registration Number (SRN) and collect your temporary campus ID slip.",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors">
      
      {/* Header Banner */}
      <section className="border-b border-border bg-card py-12 transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Homepage
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1 text-xs font-bold text-blue-600 dark:text-blue-400 uppercase">
              <Sparkles className="h-3 w-3" />
              Academic Year 2026–2027
            </span>
            <span className="text-xs text-muted-foreground">
              Official Reporting & Counseling Guidance Desk
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Admission & Verification Helpdesk
          </h1>
          <p className="mt-3 max-w-3xl text-base text-muted-foreground">
            Step-by-step guidance for newly allotted engineering candidates, document checklists, and institutional fee schedules.
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 space-y-10">
        
        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b border-border pb-4 overflow-x-auto">
          <button
            onClick={() => setActiveTab("steps")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === "steps"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-muted/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            Reporting Procedure
          </button>

          <button
            onClick={() => setActiveTab("docs")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === "docs"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-muted/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            Required Documents Checklist
          </button>

          <button
            onClick={() => setActiveTab("fees")}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === "fees"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-muted/40 text-muted-foreground hover:text-foreground"
            }`}
          >
            Fee Structure & Payment
          </button>
        </div>

        {/* Tab 1: Steps */}
        {activeTab === "steps" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {steps.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <span className="font-mono text-2xl font-black text-indigo-600 dark:text-indigo-400 block mb-2">
                    {item.step}
                  </span>
                  <h3 className="text-base font-bold text-foreground mb-2">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tab 2: Document Checklist */}
        {activeTab === "docs" && (
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <h2 className="text-lg font-bold text-foreground">Verification Documents (Original + 2 Photocopies)</h2>
              <p className="text-xs text-muted-foreground">Keep all records sorted in a single folder before proceeding to the verification counter.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {requiredDocuments.map((doc, idx) => (
                <div key={idx} className="flex items-start gap-3 p-4 rounded-xl border border-border bg-muted/20">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-foreground">{doc.title}</h4>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{doc.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: Fee Structure */}
        {activeTab === "fees" && (
          <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-foreground">B.Tech First-Year Tuition & Fee Breakup</h2>
            
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-border text-muted-foreground uppercase font-semibold">
                  <tr>
                    <th className="py-3 px-4">Fee Component</th>
                    <th className="py-3 px-4">General / OBC (INR)</th>
                    <th className="py-3 px-4">SC / ST / TFW (INR)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border text-foreground">
                  <tr>
                    <td className="py-3 px-4 font-medium">Tuition Fee (Per Semester)</td>
                    <td className="py-3 px-4">₹ 28,000</td>
                    <td className="py-3 px-4">₹ 0 (Waived)</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">Development & Lab Fund</td>
                    <td className="py-3 px-4">₹ 6,500</td>
                    <td className="py-3 px-4">₹ 6,500</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">One-Time Caution Money (Refundable)</td>
                    <td className="py-3 px-4">₹ 5,000</td>
                    <td className="py-3 px-4">₹ 5,000</td>
                  </tr>
                  <tr className="font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/20">
                    <td className="py-3.5 px-4">Total Payable at Reporting</td>
                    <td className="py-3.5 px-4">₹ 39,500</td>
                    <td className="py-3.5 px-4">₹ 11,500</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Helpdesk Contact Footer */}
        <section className="rounded-2xl border border-border bg-muted/40 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-foreground">Need Reporting Assistance?</h3>
            <p className="text-xs text-muted-foreground">The admission coordinator counter is active in the Central Administrative Block.</p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors shadow-sm shrink-0"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>Contact Admission Committee</span>
          </Link>
        </section>

      </main>
    </div>
  );
}
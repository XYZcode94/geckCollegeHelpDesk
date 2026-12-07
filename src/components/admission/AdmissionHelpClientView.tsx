"use client";

import React, { useState } from "react";
import Link from "next/link";
import BackToHome from "@/components/navigation/BackToHome";
import {
  CheckCircle2,
  Building,
  Phone,
  Clock,
  Sparkles,
  Download,
  AlertCircle,
  FileCheck2,
  CreditCard,
  ShieldCheck,
  FolderDown,
  Landmark,
  GraduationCap,
  Copy,
  Check,
} from "lucide-react";

export type FeeStudentType =
  | "regular-dayscholar"
  | "regular-hosteller"
  | "le-dayscholar"
  | "le-hosteller";

export interface DepartmentBranch {
  id: string;
  name: string;
  code: string;
  intake: number;
}

interface Props {
  departments: DepartmentBranch[];
}

export function AdmissionHelpClientView({ departments }: Props) {
  const [activeTab, setActiveTab] = useState<"steps" | "docs" | "fees" | "downloads" | "intake">("steps");
  const [selectedFeeCategory, setSelectedFeeCategory] = useState<FeeStudentType>("regular-dayscholar");
  const [copiedBankField, setCopiedBankField] = useState<string | null>(null);

  const copyToClipboard = (text: string, fieldName: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedBankField(fieldName);
      setTimeout(() => setCopiedBankField(null), 2000);
    }
  };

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
      desc: "Deposit college tuition and registration fees through designated online payment portal or on-campus SBI paschim palli desk.",
    },
    {
      step: "04",
      title: "Final Enrollment Confirmation",
      time: "Registrar Desk Signoff",
      desc: "Obtain your official Student Registration Number (SRN), submit the anti-ragging undertaking, and receive your temporary campus ID slip.",
    },
  ];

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

  const feeMatrixData: Record<
    FeeStudentType,
    {
      name: string;
      duration: string;
      table1: { particular: string; gen: string; scst: string }[];
      table1TotalGen: string;
      table1TotalScSt: string;
      table2: { particular: string; amount: string }[];
      table2Total: string;
      table2Receiver: string;
    }
  > = {
    "regular-dayscholar": {
      name: "B.Tech Regular (Day Scholar)",
      duration: "4 Years (8 Semesters)",
      table1: [
        { particular: "Admission Fee (₹10 / Year)", gen: "₹ 40", scst: "₹ 40" },
        { particular: "Tuitions Fee (₹120 / Year)", gen: "₹ 480", scst: "₹ 0 (Waived)" },
        { particular: "Development Fee & Miscellaneous Charge", gen: "₹ 11,070", scst: "₹ 11,070" },
        { particular: "Registration Fee (One-Time)", gen: "₹ 2,100", scst: "₹ 2,100" },
        { particular: "University Exam Fees (BEU Patna)", gen: "₹ 29,600", scst: "₹ 5,600" },
      ],
      table1TotalGen: "₹ 43,290",
      table1TotalScSt: "₹ 18,810",
      table2: [
        { particular: "Lodging & Fooding (₹36,000 / Year)", amount: "₹ 1,44,000" },
        { particular: "Books & Stationery Charges (₹10,000 / Year)", amount: "₹ 40,000" },
        { particular: "Laptop Support (1st Year approx)", amount: "₹ 45,000" },
      ],
      table2Total: "₹ 2,29,000",
      table2Receiver: "Student's Personal Bank Account (BSCC / Loan)",
    },
    "regular-hosteller": {
      name: "B.Tech Regular (Hosteller)",
      duration: "4 Years (8 Semesters)",
      table1: [
        { particular: "Admission Fee (₹10 / Year)", gen: "₹ 40", scst: "₹ 40" },
        { particular: "Tuitions Fee (₹120 / Year)", gen: "₹ 480", scst: "₹ 0 (Waived)" },
        { particular: "Development Fee & Miscellaneous Charge", gen: "₹ 11,070", scst: "₹ 11,070" },
        { particular: "Registration Fee (One-Time)", gen: "₹ 2,100", scst: "₹ 2,100" },
        { particular: "University Exam Fees (BEU Patna)", gen: "₹ 29,600", scst: "₹ 5,600" },
      ],
      table1TotalGen: "₹ 43,290",
      table1TotalScSt: "₹ 18,810",
      table2: [
        { particular: "Hostel Lodging & Fooding (₹56,000 / Year)", amount: "₹ 2,24,000" },
        { particular: "Books & Stationery Charges (₹10,000 / Year)", amount: "₹ 40,000" },
        { particular: "Laptop Support (1st Year approx)", amount: "₹ 45,000" },
      ],
      table2Total: "₹ 3,09,000",
      table2Receiver: "College Institutional Bank Account",
    },
    "le-dayscholar": {
      name: "B.Tech Lateral Entry (Day Scholar)",
      duration: "3 Years (2nd, 3rd & 4th Year)",
      table1: [
        { particular: "Admission Fee (₹10 / Year)", gen: "₹ 30", scst: "₹ 30" },
        { particular: "Tuitions Fee (₹120 / Year)", gen: "₹ 360", scst: "₹ 0 (Waived)" },
        { particular: "Development Fee & Miscellaneous Charge", gen: "₹ 8,570", scst: "₹ 8,570" },
        { particular: "Registration Fee (One-Time)", gen: "₹ 2,100", scst: "₹ 2,100" },
        { particular: "University Exam Fees (BEU Patna)", gen: "₹ 22,200", scst: "₹ 4,200" },
      ],
      table1TotalGen: "₹ 33,260",
      table1TotalScSt: "₹ 14,900",
      table2: [
        { particular: "Lodging & Fooding (₹36,000 / Year)", amount: "₹ 1,08,000" },
        { particular: "Books & Stationery Charges (₹10,000 / Year)", amount: "₹ 30,000" },
        { particular: "Laptop Support (2nd Year Entry approx)", amount: "₹ 45,000" },
      ],
      table2Total: "₹ 1,83,000",
      table2Receiver: "Student's Personal Bank Account (BSCC / Loan)",
    },
    "le-hosteller": {
      name: "B.Tech Lateral Entry (Hosteller)",
      duration: "3 Years (2nd, 3rd & 4th Year)",
      table1: [
        { particular: "Admission Fee (₹10 / Year)", gen: "₹ 30", scst: "₹ 30" },
        { particular: "Tuitions Fee (₹120 / Year)", gen: "₹ 360", scst: "₹ 0 (Waived)" },
        { particular: "Development Fee & Miscellaneous Charge", gen: "₹ 8,570", scst: "₹ 8,570" },
        { particular: "Registration Fee (One-Time)", gen: "₹ 2,100", scst: "₹ 2,100" },
        { particular: "University Exam Fees (BEU Patna)", gen: "₹ 22,200", scst: "₹ 4,200" },
      ],
      table1TotalGen: "₹ 33,260",
      table1TotalScSt: "₹ 14,900",
      table2: [
        { particular: "Hostel Lodging & Fooding (₹56,000 / Year)", amount: "₹ 1,68,000" },
        { particular: "Books & Stationery Charges (₹10,000 / Year)", amount: "₹ 30,000" },
        { particular: "Laptop Support (2nd Year Entry approx)", amount: "₹ 45,000" },
      ],
      table2Total: "₹ 2,43,000",
      table2Receiver: "College Institutional Bank Account",
    },
  };

  const currentFee = feeMatrixData[selectedFeeCategory];

  const officialDownloads = [
    {
      id: "fee-day-scholar",
      title: "Fee Structure — Regular (Day Scholar)",
      desc: "4-Year B.Tech course estimate approved for Student Credit Card (DRCC) and bank educational loans.",
      fileName: "Fee_Structure_Day_Scholar_GECK.pdf",
      downloadUrl: "/documents/Fee-str-day-scholar.pdf",
      category: "Fee Certificate",
    },
    {
      id: "fee-hosteller",
      title: "Fee Structure — Regular (Hosteller)",
      desc: "4-Year B.Tech complete course estimate with lodging & mess charges credited to institutional account.",
      fileName: "Fee_Structure_Hosteller_GECK.pdf",
      downloadUrl: "/documents/Fee-str-hosteller.pdf",
      category: "Fee Certificate",
    },
    {
      id: "fee-le-day-scholar",
      title: "Fee Structure — Lateral Entry (Day Scholar)",
      desc: "3-Year B.Tech (2nd to 4th Year) course estimate for diploma lateral entry admissions.",
      fileName: "Fee_Structure_LE_Day_Scholar_GECK.pdf",
      downloadUrl: "/documents/Fee-str-LE-day-scholar.pdf",
      category: "Fee Certificate",
    },
    {
      id: "fee-le-hosteller",
      title: "Fee Structure — Lateral Entry (Hosteller)",
      desc: "3-Year B.Tech course estimate including hostel lodging & fooding for lateral entry candidates.",
      fileName: "Fee_Structure_LE_Hosteller_GECK.pdf",
      downloadUrl: "/documents/Fee-str-LE-hosteller.pdf",
      category: "Fee Certificate",
    },
    {
      id: "bonafide-cert",
      title: "Official Bonafide Certificate Proforma",
      desc: "Standard institutional bonafide certificate issued for Bihar Student Credit Card (BSCC) and scholarship desks.",
      fileName: "Bonafide_Certificate_GECK.pdf",
      downloadUrl: "/documents/Bonafide-Certificate.pdf",
      category: "Institutional",
    },
    {
      id: "gap-affidavit",
      title: "Gap Year Affidavit (Stamp Paper Format)",
      desc: "Mandatory non-judicial stamp paper affidavit for students with a 1+ year study gap after Class 12.",
      fileName: "Gap_Year_Affidavit_Format.pdf",
      downloadUrl: "/documents/gap-affidavit.pdf",
      category: "Mandatory Proforma",
    },
    {
      id: "anti-ragging",
      title: "Anti-Ragging Undertaking (Student & Parent)",
      desc: "Statutory joint undertaking proforma prescribed by AICTE and Bihar Engineering University (BEU), Patna.",
      fileName: "Anti_Ragging_Undertaking.pdf",
      downloadUrl: "/documents/anti-ragging-affidavit.pdf",
      category: "Mandatory Proforma",
    },
    {
      id: "medical-fitness",
      title: "Medical Fitness Certificate Proforma",
      desc: "Standard proforma to be certified, signed, and stamped by an authorized MBBS or higher practitioner.",
      fileName: "Medical_Fitness_Certificate.pdf",
      downloadUrl: "/documents/medical-fitness-certificate.pdf",
      category: "Mandatory Proforma",
    },
    {
      id: "provisional-undertaking",
      title: "Provisional Admission Undertaking Proforma",
      desc: "Conditional undertaking proforma for candidates submitting pending original Migration or Transfer Certificates (CLC/TC).",
      fileName: "Provisional_Admission_Undertaking.pdf",
      downloadUrl: "/documents/undertaking-format.pdf",
      category: "Institutional",
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* ── 1. Unified Header ── */}
      <header className="border-b border-border bg-gradient-to-b from-muted/50 via-background to-background pt-6 pb-10 sm:pb-12">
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
                  {departments.length} Approved Engineering Branches
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-accent border border-primary/30 px-2 py-0.5 text-xs font-bold text-primary">
                  <ShieldCheck className="h-3 w-3" /> AICTE-approved • BEU-affiliated
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground font-serif">
                Admission &amp; Verification Helpdesk
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                Official institutional instructions for newly allotted candidates, authoritative course fee structures, and prescribed proformas for DRCC Student Credit Card and bank loans.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto px-3.5 py-2 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-xs">
              <Building className="h-4 w-4 text-primary shrink-0" />
              <span>Reporting Venue: <strong className="text-foreground">Central Auditorium, GEC Kishanganj</strong></span>
            </div>
          </div>
        </div>
      </header>

      {/* ── 2. Navigation Tabs ── */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:pt-8 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
        <div className="flex items-center gap-1.5 p-1.5 rounded-2xl border border-border bg-card w-full sm:w-fit max-w-full overflow-x-auto shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab("steps")}
            className={`inline-flex min-h-11 sm:min-h-9 items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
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
            className={`inline-flex min-h-11 sm:min-h-9 items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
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
            className={`inline-flex min-h-11 sm:min-h-9 items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "fees"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <CreditCard className="h-3.5 w-3.5" />
            <span>Fee Structure &amp; Payment</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("intake")}
            className={`inline-flex min-h-11 sm:min-h-9 items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "intake"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Approved Seat Intake ({departments.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("downloads")}
            className={`inline-flex min-h-11 sm:min-h-9 items-center gap-2 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "downloads"
                ? "bg-primary text-primary-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            <FolderDown className="h-3.5 w-3.5" />
            <span>Official Formats &amp; Downloads</span>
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

            <div className="rounded-2xl border border-primary/20 bg-accent/30 p-4 sm:p-5 flex items-start gap-3 text-xs text-foreground">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-primary" />
              <div className="space-y-1">
                <span className="font-bold block text-primary">Important Candidate Advisory:</span>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Failure to report physically during your allotted counseling round dates will automatically lead to the cancellation of the allotted seat. Ensure all original certificates and two sets of self-attested photocopies are brought on day one.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── Tab 2: Document Checklist ── */}
        {activeTab === "docs" && (
          <div className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
              <div>
                <h2 className="text-base font-bold text-foreground">
                  Verification Records (Original + 2 Self-Attested Sets)
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Arrange all certificates sequentially in a single folder before proceeding to the scrutiny counter.
                </p>
              </div>
              <span className="text-xs font-mono text-muted-foreground bg-muted px-3 py-1 rounded-lg border border-border self-start sm:self-auto shrink-0">
                Total Required: 8 Records
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
              {requiredDocuments.map((doc, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3.5 sm:gap-4 p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-xs transition-all hover:border-primary/40 hover:shadow-xs"
                >
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-foreground">{doc.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{doc.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Tab 3: Fee Structure & Payment ── */}
        {activeTab === "fees" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2 p-1.5 rounded-2xl border border-border bg-card shadow-xs">
              {[
                { id: "regular-dayscholar", label: "Regular — Day Scholar (4 Yr)" },
                { id: "regular-hosteller", label: "Regular — Hosteller (4 Yr)" },
                { id: "le-dayscholar", label: "Lateral Entry — Day Scholar (3 Yr)" },
                { id: "le-hosteller", label: "Lateral Entry — Hosteller (3 Yr)" },
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedFeeCategory(cat.id as FeeStudentType)}
                  className={`min-h-11 sm:min-h-9 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer text-left sm:text-center ${
                    selectedFeeCategory === cat.id
                      ? "bg-primary text-primary-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-8 shadow-xs space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                      Table 1: Institutional Dues
                    </span>
                    <span className="text-xs font-medium text-muted-foreground">
                      ({currentFee.duration})
                    </span>
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-foreground mt-1.5">
                    {currentFee.name} — Institutional Account Fee
                  </h2>
                </div>
                <div className="sm:text-right self-start sm:self-auto shrink-0">
                  <span className="text-xs text-muted-foreground block">Payable via</span>
                  <span className="text-xs font-bold text-foreground">SBI Paschim Palli, Kishanganj</span>
                </div>
              </div>

              {/* Mobile Cards for Table 1 */}
              <div className="space-y-2.5 md:hidden">
                {currentFee.table1.map((row, idx) => (
                  <div key={idx} className="rounded-xl border border-border bg-muted/15 p-3.5 space-y-2">
                    <p className="text-xs font-semibold text-foreground">{row.particular}</p>
                    <div className="grid grid-cols-2 gap-2 border-t border-border/60 pt-2 text-xs">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">Gen / BC / EBC</span>
                        <span className="font-mono font-bold text-foreground">{row.gen}</span>
                      </div>
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">SC / ST</span>
                        <span className="font-mono font-bold text-primary">{row.scst}</span>
                      </div>
                    </div>
                  </div>
                ))}
                <div className="rounded-xl border-2 border-primary/25 bg-primary/5 p-3.5 space-y-2">
                  <p className="font-serif text-xs font-bold text-foreground">Total Table 1 (To College Account)</p>
                  <div className="grid grid-cols-2 gap-2 border-t border-primary/20 pt-2">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">Gen / BC / EBC</span>
                      <span className="font-mono text-sm font-bold text-primary">{currentFee.table1TotalGen}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground block">SC / ST</span>
                      <span className="font-mono text-sm font-bold text-primary">{currentFee.table1TotalScSt}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Desktop Table 1 */}
              <div className="hidden md:block overflow-x-auto rounded-xl border border-border">
                <table className="w-full min-w-[540px] text-xs text-left">
                  <thead className="border-b border-border bg-muted/40 text-muted-foreground uppercase text-[10px] font-bold tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Expenditure Head</th>
                      <th className="py-3 px-4">General / BC / EBC Total</th>
                      <th className="py-3 px-4">SC / ST Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-foreground">
                    {currentFee.table1.map((row, idx) => (
                      <tr key={idx} className="hover:bg-muted/20 transition-colors">
                        <td className="py-3 px-4 font-medium">{row.particular}</td>
                        <td className="py-3 px-4 font-mono font-semibold">{row.gen}</td>
                        <td className="py-3 px-4 font-mono font-semibold text-primary">
                          {row.scst}
                        </td>
                      </tr>
                    ))}
                    <tr className="font-bold text-foreground bg-primary/5 border-t-2 border-primary/20">
                      <td className="py-3.5 px-4 font-serif text-sm">
                        Total Table 1 (To College Account)
                      </td>
                      <td className="py-3.5 px-4 font-mono text-primary text-sm sm:text-base">
                        {currentFee.table1TotalGen}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-primary text-sm sm:text-base">
                        {currentFee.table1TotalScSt}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="pt-4 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                      Table 2: Living &amp; Academic Support
                    </span>
                    <h3 className="text-sm font-bold text-foreground mt-1.5">
                      Lodging, Fooding, Books &amp; Laptop Estimates
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-muted-foreground bg-muted px-2.5 py-1 rounded-md border border-border self-start sm:self-auto break-words">
                    Receiver: {currentFee.table2Receiver}
                  </span>
                </div>

                {/* Mobile Cards for Table 2 */}
                <div className="space-y-2 md:hidden">
                  {currentFee.table2.map((row, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/15 px-3.5 py-3 text-xs">
                      <span className="font-medium text-foreground">{row.particular}</span>
                      <span className="font-mono font-semibold text-foreground shrink-0">{row.amount}</span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 px-3.5 py-3 text-xs font-bold">
                    <span className="text-foreground">Total Table 2 Estimate</span>
                    <span className="font-mono text-sm text-foreground shrink-0">{currentFee.table2Total}</span>
                  </div>
                </div>

                {/* Desktop Table 2 */}
                <div className="hidden md:block overflow-x-auto rounded-xl border border-border">
                  <table className="w-full text-xs text-left">
                    <thead className="border-b border-border bg-muted/40 text-muted-foreground uppercase text-[10px] font-bold tracking-wider">
                      <tr>
                        <th className="py-3 px-4">Component</th>
                        <th className="py-3 px-4">Estimated Total Cost</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border text-foreground">
                      {currentFee.table2.map((row, idx) => (
                        <tr key={idx} className="hover:bg-muted/20 transition-colors">
                          <td className="py-3 px-4 font-medium">{row.particular}</td>
                          <td className="py-3 px-4 font-mono font-semibold">{row.amount}</td>
                        </tr>
                      ))}
                      <tr className="font-bold text-foreground bg-muted/30">
                        <td className="py-3 px-4">Total Table 2 Estimate</td>
                        <td className="py-3 px-4 font-mono text-sm font-bold text-foreground">
                          {currentFee.table2Total}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Official Institutional Bank Details Card */}
              <div className="rounded-2xl border border-border bg-muted/20 p-4 sm:p-5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0 w-full">
                  <div className="h-10 w-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0">
                    <Landmark className="h-5 w-5 text-primary" />
                  </div>
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground">
                      Official Institutional Bank Details
                    </span>
                    <strong className="block text-xs sm:text-sm text-foreground">
                      Principal, Government Engineering College, Kishanganj
                    </strong>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span className="w-full sm:w-auto">SBI Paschim Palli, Kishanganj</span>
                      
                      <button
                        type="button"
                        onClick={() => copyToClipboard("38244211901", "account")}
                        className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 hover:text-foreground transition-colors cursor-pointer"
                      >
                        <span>A/C: <strong className="font-mono text-foreground">38244211901</strong></span>
                        {copiedBankField === "account" ? (
                          <Check className="h-3.5 w-3.5 text-primary" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => copyToClipboard("SBIN0006426", "ifsc")}
                        className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-2.5 py-1.5 hover:text-foreground transition-colors cursor-pointer"
                      >
                        <span>IFSC: <strong className="font-mono text-foreground">SBIN0006426</strong></span>
                        {copiedBankField === "ifsc" ? (
                          <Check className="h-3.5 w-3.5 text-primary" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveTab("downloads")}
                  className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 text-xs font-bold text-primary hover:underline shrink-0 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Signed Fee Certificate</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Tab 4: Approved Seat Intake Matrix ── */}
        {activeTab === "intake" && (
          <div className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-foreground">
                  Approved B.Tech Seat Intake
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Annual sanctioned intake for the undergraduate engineering branches listed below.
                </p>
              </div>
              <span className="text-xs font-mono text-primary bg-primary/10 px-3 py-1 rounded-lg border border-primary/20 font-bold self-start sm:self-auto">
                Total seats: {departments.reduce((total, department) => total + department.intake, 0)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {departments.map((dept, index) => (
                <div
                  key={dept.id || dept.code}
                  className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs flex flex-col justify-between hover:border-primary/40 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded border border-primary/20">
                        {dept.code}
                      </span>
                      <span className="text-[10px] font-mono text-muted-foreground">Branch 0{index + 1}</span>
                    </div>
                    <h3 className="text-sm font-bold text-foreground pt-1">{dept.name}</h3>
                  </div>

                  <div className="pt-4 mt-3 border-t border-border flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Sanctioned Intake:</span>
                    <span className="font-mono font-bold text-foreground">{dept.intake} seats</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-border bg-muted/20 p-4 text-xs text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Lateral Entry Reservation: </strong>
              An additional 10% supernumerary seats (6 seats per discipline) are reserved strictly for Diploma holders through BCECE (LE) for direct admission into the 3rd Semester (2nd Year).
            </div>
          </div>
        )}

        {/* ── Tab 5: Official Formats & Downloads ── */}
        {activeTab === "downloads" && (
          <div className="rounded-2xl sm:rounded-3xl border border-border bg-card p-4 sm:p-8 shadow-xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-foreground">
                  Official Proformas, Fee Certificates &amp; Statutory Affidavits
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Download authenticated certificates for Bihar Student Credit Card (DRCC), bank education loans, and verification reporting.
                </p>
              </div>
              <span className="text-xs font-mono text-muted-foreground bg-muted px-3 py-1 rounded-lg border border-border self-start sm:self-auto shrink-0">
                Total Formats: {officialDownloads.length} Records
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {officialDownloads.map((doc) => (
                <div
                  key={doc.id}
                  className="flex flex-col justify-between sm:flex-row sm:items-center gap-4 p-4 sm:p-5 rounded-2xl border border-border bg-card shadow-xs transition-all hover:border-primary/40 hover:shadow-xs"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-primary bg-primary/10 px-1.5 py-0.5 rounded border border-primary/20">
                          {doc.category}
                        </span>
                      </div>
                      <h3 className="text-xs sm:text-sm font-bold text-foreground">{doc.title}</h3>
                      <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{doc.desc}</p>
                    </div>
                  </div>

                  <a
                    href={doc.downloadUrl}
                    download={doc.fileName}
                    className="inline-flex min-h-11 sm:min-h-9 w-full sm:w-auto items-center justify-center gap-2 shrink-0 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-xs transition-all hover:opacity-90 active:scale-95 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download PDF</span>
                  </a>
                </div>
              ))}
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
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-xs font-bold text-primary-foreground hover:opacity-90 transition-all shadow-xs shrink-0 cursor-pointer"
          >
            <Phone className="h-3.5 w-3.5" />
            <span>Contact Admission Committee</span>
          </Link>
        </section>
      </main>
    </div>
  );
}
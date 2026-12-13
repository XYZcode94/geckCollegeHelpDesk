import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { DEPARTMENTS } from "@/data/departments";
import {
  admissionOfficers,
  admissionReportingSteps,
  documentChecklist,
  feeMatrix,
} from "@/data/helpdeskData";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    let departments: Array<{
      id: string;
      code: string;
      name: string;
      intakeCapacity: number;
      establishedYear: number;
    }> = [];

    try {
      const dbDepts = await prisma.department.findMany({
        where: { intakeCapacity: { gt: 0 } },
        select: {
          id: true,
          code: true,
          name: true,
          intakeCapacity: true,
          establishedYear: true,
        },
        orderBy: { name: "asc" },
      });
      departments = dbDepts;
    } catch (err) {
      console.warn("Admission Help DB fallback triggered:", err);
    }

    if (departments.length === 0) {
      departments = Object.values(DEPARTMENTS)
        .filter((d) => d.intakeCapacity > 0)
        .map((d) => ({
          id: d.id,
          code: d.code,
          name: d.name,
          intakeCapacity: d.intakeCapacity,
          establishedYear: d.establishedYear,
        }));
    }

const OFFICIAL_DOWNLOADS = [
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

const DETAILED_FEE_MATRIX = {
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

const BANK_DETAILS = {
  accountName: "Principal, Government Engineering College, Kishanganj",
  bankBranch: "SBI Paschim Palli, Kishanganj",
  accountNumber: "38244211901",
  ifscCode: "SBIN0006426",
};

    return NextResponse.json({
      success: true,
      departments,
      reportingSteps: admissionReportingSteps,
      documentChecklist,
      feeMatrix,
      detailedFeeMatrix: DETAILED_FEE_MATRIX,
      officialDownloads: OFFICIAL_DOWNLOADS,
      bankDetails: BANK_DETAILS,
      admissionOfficers,
    });
  } catch (error) {
    console.error("Admission Help API Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load admission helpdesk details." },
      { status: 500 }
    );
  }
}

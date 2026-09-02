export interface LiveStatusItem {
  id: string;
  facility: string;
  status: "Open" | "Closed" | "Serving" | "24/7 Active";
  statusColor: "emerald" | "amber" | "rose" | "indigo";
  currentDetail: string;
  inCharge: string;
  contact: string;
}

export interface AdmissionStep {
  stepNumber: number;
  title: string;
  description: string;
  counter: string;
  documentsNeeded: string[];
}

export interface DocumentItem {
  id: string;
  name: string;
  type: "Original" | "Photocopy (3 sets)" | "Affidavit / Format";
  mandatory: boolean;
  remarks: string;
}

export interface FeeCategory {
  quota: string;
  tuitionFee: string;
  developmentFee: string;
  hostelFee: string;
  messAdvance: string;
  totalPayable: string;
  paymentMode: string;
}

// 1. Live Status Strip Data
export const liveCampusStatus: LiveStatusItem[] = [
  {
    id: "medical",
    facility: "Campus Health Centre & OPD",
    status: "Open",
    statusColor: "emerald",
    currentDetail: "Dr. Hemant Joshi (MD, Gen. Medicine) on duty",
    inCharge: "Dispensary Block, Room 1",
    contact: "+91 1800-001-9912",
  },
  {
    id: "library",
    facility: "Central Reading Hall",
    status: "Open",
    statusColor: "emerald",
    currentDetail: "142 Seats Available • RFID Checkout Active",
    inCharge: "Ground Floor Circulation Desk",
    contact: "Ext: 4580",
  },
  {
    id: "mess",
    facility: "Central Dining Hall",
    status: "Serving",
    statusColor: "indigo",
    currentDetail: "Lunch: Paneer Butter Masala / Dal Tadka / Rice / Roti",
    inCharge: "Mess Hall 1 & 2",
    contact: "Mess Supervisor (Ext: 221)",
  },
  {
    id: "security",
    facility: "Anti-Ragging & Security Control",
    status: "24/7 Active",
    statusColor: "emerald",
    currentDetail: "Main Gate Quick Response Team Active",
    inCharge: "Control Room, Gate 1",
    contact: "+91 1800-001-9911",
  },
];

// 2. Admission Helpdesk & Reporting Workflow
export const admissionReportingSteps: AdmissionStep[] = [
  {
    stepNumber: 1,
    title: "Token Generation & Identity Screening",
    description: "Present your official State/Central Allotment Letter along with photo ID at the entrance reception to receive a token number.",
    counter: "Counter 1 & 2 (Main Auditorium Lobby)",
    documentsNeeded: ["Provisional Seat Allotment Letter", "Government Photo ID (Aadhaar / Voter ID)"],
  },
  {
    stepNumber: 2,
    title: "Original Document Verification",
    description: "Verification committee validates 10th/12th marksheets, caste, domicile, income, and medical fitness certificates.",
    counter: "Counters 3 to 6 (Branch-wise Allotted Lecture Halls)",
    documentsNeeded: [
      "10th & 12th Passing Certificates & Marksheets",
      "Rank / Score Card",
      "Residential / Domicile Certificate",
      "Caste / EWS / TFW Certificate (if applicable)",
      "Medical Fitness Certificate issued by Govt Medical Officer",
    ],
  },
  {
    stepNumber: 3,
    title: "Challan & Institutional Fee Settlement",
    description: "Deposit semester fees through online state payment gateway / treasury challan and obtain an official verification stamp.",
    counter: "Bank Special Counter (Accounts Section, Room 104)",
    documentsNeeded: ["Fee Deposit Receipt / Challan Copy", "Verification Slip from Step 2"],
  },
  {
    stepNumber: 4,
    title: "Hostel Allotment & Digital ID Registration",
    description: "Fill hostel preference forms, submit mess security deposit, and take biometric profile photos for RFID smart cards.",
    counter: "Hostel Affairs Desk (Student Activity Center)",
    documentsNeeded: ["Hostel Undertaking Form", "Anti-Ragging Affidavits (Student & Parent)"],
  },
];

export const documentChecklist: DocumentItem[] = [
  { id: "d1", name: "Provisional Seat Allotment Letter", type: "Original", mandatory: true, remarks: "Downloaded from official counseling portal" },
  { id: "d2", name: "Entrance Exam Rank / Score Card", type: "Original", mandatory: true, remarks: "Admit Card + Score Sheet" },
  { id: "d3", name: "Class 10th Board Certificate & Marksheet", type: "Original", mandatory: true, remarks: "Proof of date of birth" },
  { id: "d4", name: "Class 12th / Intermediate Marksheet", type: "Original", mandatory: true, remarks: "Minimum eligibility verification" },
  { id: "d5", name: "Permanent Residential / Domicile Certificate", type: "Original", mandatory: true, remarks: "Issued by authorized SDO / Circle Officer" },
  { id: "d6", name: "Caste Certificate (SC/ST/OBC-NCL)", type: "Original", mandatory: false, remarks: "Required for reserved category quota claims" },
  { id: "d7", name: "Income Certificate (TFW / EWS Quota)", type: "Original", mandatory: false, remarks: "Must be issued for current financial year" },
  { id: "d8", name: "School / College Leaving Certificate (CLC/TC)", type: "Original", mandatory: true, remarks: "Mandatory surrender at admission desk" },
  { id: "d9", name: "Migration Certificate", type: "Original", mandatory: true, remarks: "Required for university registration" },
  { id: "d10", name: "Anti-Ragging Affidavits (Student & Parent)", type: "Affidavit / Format", mandatory: true, remarks: "Signed on ₹10 non-judicial stamp or e-portal" },
  { id: "d11", name: "Medical Fitness Certificate", type: "Affidavit / Format", mandatory: true, remarks: "Signed by a registered Medical Practitioner (MBBS)" },
  { id: "d12", name: "Passport Size Color Photographs (6 Copies)", type: "Original", mandatory: true, remarks: "Identical to application form photo" },
];

export const feeMatrix: FeeCategory[] = [
  {
    quota: "General / OBC Category",
    tuitionFee: "₹ 26,500 / Sem",
    developmentFee: "₹ 5,000 / Year",
    hostelFee: "₹ 6,000 / Sem",
    messAdvance: "₹ 18,000 / Sem",
    totalPayable: "₹ 55,500",
    paymentMode: "Govt Treasury Portal / Net Banking / SBI Collect",
  },
  {
    quota: "SC / ST Category (State Quota)",
    tuitionFee: "₹ 0 (Tuition Exempt)",
    developmentFee: "₹ 2,500 / Year",
    hostelFee: "₹ 3,000 / Sem",
    messAdvance: "₹ 18,000 / Sem",
    totalPayable: "₹ 23,500",
    paymentMode: "Govt Treasury Portal / SBI Collect",
  },
  {
    quota: "Tuition Fee Waiver (TFW Scheme)",
    tuitionFee: "₹ 0 (Tuition Exempt)",
    developmentFee: "₹ 5,000 / Year",
    hostelFee: "₹ 6,000 / Sem",
    messAdvance: "₹ 18,000 / Sem",
    totalPayable: "₹ 29,000",
    paymentMode: "Govt Treasury Portal / SBI Collect",
  },
];

export const admissionOfficers = [
  {
    name: "Dr. P. K. Srivastava",
    role: "Chairman, Admission & Counseling Committee",
    office: "Administrative Block, Room 101",
    email: "admission.chair@govcollege.edu",
    phone: "+91 1800-123-9001",
  },
  {
    name: "Prof. Animesh Mukherjee",
    role: "Nodal Officer (Document Verification)",
    office: "Lecture Hall Complex, Room L-102",
    email: "verification@govcollege.edu",
    phone: "+91 1800-123-9002",
  },
  {
    name: "Mr. R. C. Soren",
    role: "Accounts Officer (Fee & Treasury Challan Desk)",
    office: "Accounts Wing, Room 105",
    email: "accounts.help@govcollege.edu",
    phone: "+91 1800-123-9003",
  },
];
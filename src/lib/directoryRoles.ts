export const ACADEMIC_FACULTY_ROLES = ["FACULTY", "HOD"] as const;
export type AcademicFacultyRole = (typeof ACADEMIC_FACULTY_ROLES)[number];

export const NON_FACULTY_STAFF_ROLES = [
  "ADMIN",
  "SUPER_ADMIN",
  "WEBMASTER",
  "DEAN",
  "REGISTRAR",
  "CLERK",
  "ACCOUNTANT",
  "ACCOUNTANT_CLERK",
  "LIBRARIAN",
  "WARDEN",
  "HOSTEL_INCHARGE",
  "MESS_INCHARGE",
  "LAB_ASSISTANT",
  "GUARD",
  "STAFF",
  "OTHER",
] as const;
export type NonFacultyStaffRole = (typeof NON_FACULTY_STAFF_ROLES)[number];

export const VALID_EMPLOYMENT_TYPES = ["PERMANENT", "TEMPORARY", "GUEST"] as const;
export type EmploymentTypeOption = (typeof VALID_EMPLOYMENT_TYPES)[number];

export const VALID_STAFF_STATUSES = ["ACTIVE", "SUSPENDED"] as const;
export type StaffStatusOption = (typeof VALID_STAFF_STATUSES)[number];

export const FACULTY_ROLE_OPTIONS: Array<{
  value: AcademicFacultyRole;
  label: string;
  defaultDesignation: string;
}> = [
  {
    value: "FACULTY",
    label: "Faculty Member",
    defaultDesignation: "Assistant Professor",
  },
  {
    value: "HOD",
    label: "Head of Department (HOD)",
    defaultDesignation: "Professor & HOD",
  },
];

export const FACULTY_DESIGNATION_SUGGESTIONS = [
  "Assistant Professor",
  "Associate Professor",
  "Professor",
  "Professor & HOD",
  "Associate Professor & HOD",
  "Assistant Professor & HOD",
  "Principal & Professor",
  "Adjunct Faculty",
  "Guest Lecturer",
];

export interface StaffCategoryPreset {
  key: string;
  label: string;
  group: string;
  role: NonFacultyStaffRole;
  defaultDepartment: string;
  defaultDesignation: string;
  suggestedDepartments: string[];
  suggestedDesignations: string[];
  supportsHostelScope?: boolean;
}

export const STAFF_CATEGORY_PRESETS: StaffCategoryPreset[] = [
  {
    key: "ADMISSION_STAFF",
    label: "Admission Staff",
    group: "Admissions & Academic Support",
    role: "CLERK",
    defaultDepartment: "Admission Cell",
    defaultDesignation: "Admission Staff",
    suggestedDepartments: ["Admission Cell", "Student Welfare Section", "Academic Section"],
    suggestedDesignations: ["Admission Staff", "Admission Officer", "Admission Counselor", "Senior Clerk"],
  },
  {
    key: "GUARD",
    label: "Security Guard",
    group: "Campus Security",
    role: "GUARD",
    defaultDepartment: "Campus Security",
    defaultDesignation: "Campus Guard",
    suggestedDepartments: ["Campus Security", "Main Gate & Checkposts", "Hostel Gate Security"],
    suggestedDesignations: ["Campus Guard", "Security Supervisor", "Chief Security Officer"],
  },
  {
    key: "WEB_MAINTAINER",
    label: "Web Maintainer / Webmaster",
    group: "Digital & Portal Operations",
    role: "WEBMASTER",
    defaultDepartment: "Web Development & Digital Operations",
    defaultDesignation: "Web Maintainer",
    suggestedDepartments: [
      "Web Development & Digital Operations",
      "Media & Public Relations Cell",
      "IT Infrastructure Cell",
    ],
    suggestedDesignations: [
      "Web Maintainer",
      "Webmaster & Portal Manager",
      "Content Management Lead",
      "Digital Media Coordinator",
    ],
  },
  {
    key: "APP_MAINTAINER",
    label: "App Maintainer",
    group: "Digital & Portal Operations",
    role: "STAFF",
    defaultDepartment: "App & Mobile Operations",
    defaultDesignation: "App Maintainer",
    suggestedDepartments: ["App & Mobile Operations", "IT Infrastructure Cell", "Web Development & Digital Operations"],
    suggestedDesignations: ["App Maintainer", "Mobile Application Engineer", "Portal Support Engineer"],
  },
  {
    key: "ADMINISTRATIVE_STAFF",
    label: "Administrative Staff",
    group: "Administration",
    role: "STAFF",
    defaultDepartment: "Administration",
    defaultDesignation: "Administrative Staff",
    suggestedDepartments: ["Administration", "Establishment Branch", "Executive Office"],
    suggestedDesignations: ["Administrative Staff", "Office Coordinator", "Executive Assistant"],
  },
  {
    key: "CLERK",
    label: "Clerk / Office Assistant",
    group: "Administration",
    role: "CLERK",
    defaultDepartment: "Academic Section",
    defaultDesignation: "Junior Clerk",
    suggestedDepartments: [
      "Academic Section",
      "Examination Cell",
      "Student Welfare Section",
      "Establishment Branch",
      "Dispatch & Records",
    ],
    suggestedDesignations: ["Senior Clerk", "Junior Clerk", "Office Assistant", "Data Entry Operator"],
  },
  {
    key: "LAB_ASSISTANT",
    label: "Lab Assistant / Technician",
    group: "Technical & Laboratories",
    role: "LAB_ASSISTANT",
    defaultDepartment: "Engineering Laboratories",
    defaultDesignation: "Lab Assistant",
    suggestedDepartments: [
      "Engineering Laboratories",
      "Computer Science & Engineering",
      "Civil Engineering",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Electronics & Communication Engineering",
      "Physics & Chemistry Labs",
    ],
    suggestedDesignations: ["Senior Lab Technician", "Lab Assistant", "Technical Instructor"],
  },
  {
    key: "WARDEN",
    label: "Hostel Warden",
    group: "Hostel & Dining",
    role: "WARDEN",
    defaultDepartment: "Hostel Administration",
    defaultDesignation: "Hostel Warden",
    suggestedDepartments: ["Hostel Administration", "Chief Warden Office", "Boys Hostel Campus", "Girls Hostel Campus"],
    suggestedDesignations: ["Chief Warden", "Hostel Warden", "Assistant Warden", "Hostel Supervisor"],
    supportsHostelScope: true,
  },
  {
    key: "HOSTEL_INCHARGE",
    label: "Hostel Incharge",
    group: "Hostel & Dining",
    role: "HOSTEL_INCHARGE",
    defaultDepartment: "Hostel Administration",
    defaultDesignation: "Hostel Incharge",
    suggestedDepartments: ["Hostel Administration", "Boys Hostel Campus", "Girls Hostel Campus"],
    suggestedDesignations: ["Hostel Incharge", "Hostel Superintendent"],
    supportsHostelScope: true,
  },
  {
    key: "MESS_INCHARGE",
    label: "Mess Incharge",
    group: "Hostel & Dining",
    role: "MESS_INCHARGE",
    defaultDepartment: "Hostel Mess & Dining",
    defaultDesignation: "Mess Incharge",
    suggestedDepartments: ["Hostel Mess & Dining", "Hostel Administration"],
    suggestedDesignations: ["Mess Incharge", "Mess Supervisor", "Dining Coordinator"],
    supportsHostelScope: true,
  },
  {
    key: "REGISTRAR",
    label: "Registrar",
    group: "Administration",
    role: "REGISTRAR",
    defaultDepartment: "Office of the Registrar",
    defaultDesignation: "Registrar",
    suggestedDepartments: ["Office of the Registrar", "Administration"],
    suggestedDesignations: ["Registrar", "Deputy Registrar", "Assistant Registrar"],
  },
  {
    key: "ACCOUNTANT",
    label: "Accountant",
    group: "Accounts & Finance",
    role: "ACCOUNTANT",
    defaultDepartment: "Accounts & Audit",
    defaultDesignation: "Accountant",
    suggestedDepartments: ["Accounts & Audit", "Finance Branch", "Billing & Cashier Cell"],
    suggestedDesignations: ["Chief Accountant", "Accountant", "Cashier", "Auditor"],
  },
  {
    key: "ACCOUNTANT_CLERK",
    label: "Accounts Clerk",
    group: "Accounts & Finance",
    role: "ACCOUNTANT_CLERK",
    defaultDepartment: "Accounts & Audit",
    defaultDesignation: "Accounts Clerk",
    suggestedDepartments: ["Accounts & Audit", "Finance Branch", "Billing & Cashier Cell"],
    suggestedDesignations: ["Accounts Clerk", "Billing Assistant"],
  },
  {
    key: "LIBRARIAN",
    label: "Librarian",
    group: "Library Services",
    role: "LIBRARIAN",
    defaultDepartment: "Central Library",
    defaultDesignation: "Head Librarian",
    suggestedDepartments: ["Central Library", "Digital Resource Center"],
    suggestedDesignations: ["Head Librarian", "Assistant Librarian", "Library Attendant"],
  },
  {
    key: "DEAN",
    label: "Dean",
    group: "Executive Leadership",
    role: "DEAN",
    defaultDepartment: "Academic Affairs",
    defaultDesignation: "Dean of Academic Affairs",
    suggestedDepartments: ["Academic Affairs", "Student Welfare", "Research & Development", "Executive Office"],
    suggestedDesignations: ["Dean of Academic Affairs", "Dean of Student Welfare", "Dean of R&D", "Associate Dean"],
  },
  {
    key: "ADMIN",
    label: "System Administrator",
    group: "Executive Leadership",
    role: "ADMIN",
    defaultDepartment: "System Administration",
    defaultDesignation: "System Administrator",
    suggestedDepartments: ["System Administration", "Executive Office", "IT Infrastructure Cell"],
    suggestedDesignations: ["System Administrator", "IT Director", "Super Administrator"],
  },
  {
    key: "OTHER",
    label: "Estate / Other Staff",
    group: "Campus Operations",
    role: "OTHER",
    defaultDepartment: "Estate & Maintenance",
    defaultDesignation: "Campus Support Staff",
    suggestedDepartments: ["Estate & Maintenance", "Campus Operations", "Medical & Wellness Center", "Transport Cell"],
    suggestedDesignations: ["Maintenance Supervisor", "Estate Staff", "Medical Attendant", "Campus Support Staff"],
  },
];

export function isAcademicFacultyRole(role: unknown): role is AcademicFacultyRole {
  const normalized = String(role || "").trim().toUpperCase();
  return (ACADEMIC_FACULTY_ROLES as readonly string[]).includes(normalized);
}

export function isNonFacultyStaffRole(role: unknown): role is NonFacultyStaffRole {
  const normalized = String(role || "").trim().toUpperCase();
  return (NON_FACULTY_STAFF_ROLES as readonly string[]).includes(normalized);
}

export function inferStaffPresetKey(member: {
  role?: string | null;
  department?: string | null;
  designation?: string | null;
}): string {
  const role = String(member.role || "").trim().toUpperCase();
  const dept = String(member.department || "").toLowerCase();
  const desig = String(member.designation || "").toLowerCase();

  if (role === "CLERK" && (dept.includes("admission") || desig.includes("admission"))) {
    return "ADMISSION_STAFF";
  }
  if (role === "STAFF" && (dept.includes("app") || dept.includes("mobile") || desig.includes("app maintainer"))) {
    return "APP_MAINTAINER";
  }
  if (role === "WEBMASTER") {
    return "WEB_MAINTAINER";
  }
  if (role === "STAFF") {
    return "ADMINISTRATIVE_STAFF";
  }

  const byRole = STAFF_CATEGORY_PRESETS.find((p) => p.role === role);
  return byRole ? byRole.key : "OTHER";
}

export function getStaffCategoryLabel(member: {
  role?: string | null;
  department?: string | null;
  designation?: string | null;
}): string {
  const key = inferStaffPresetKey(member);
  return STAFF_CATEGORY_PRESETS.find((p) => p.key === key)?.label || member.role || "Staff";
}

export interface JsonDeptFacultyEntry {
  id?: string;
  name?: string;
  fullName?: string;
  role?: string;
  designation?: string;
  qualification?: string;
  specialization?: string;
  email?: string;
  phone?: string;
  office?: string;
  bio?: string;
  image?: string;
  avatarUrl?: string;
}

export function upsertDepartmentJsonFacultyMember(
  existingRaw: unknown,
  updated: {
    id: string;
    fullName: string;
    designation: string;
    email: string;
    phone: string | null;
    office: string | null;
    qualification: string;
    specialization: string;
    bio: string | null;
    previousEmails?: string[];
    previousIds?: string[];
  }
): JsonDeptFacultyEntry[] {
  const current: JsonDeptFacultyEntry[] = Array.isArray(existingRaw)
    ? existingRaw.map((item) => (typeof item === "object" && item ? { ...(item as JsonDeptFacultyEntry) } : {}))
    : [];

  const matchEmails = new Set(
    [updated.email, ...(updated.previousEmails || [])]
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean)
  );
  const matchIds = new Set(
    [updated.id, ...(updated.previousIds || [])]
      .map((id) => id.trim().toLowerCase())
      .filter(Boolean)
  );

  const matchIndex = current.findIndex((entry) => {
    const entryEmail = String(entry.email || "").trim().toLowerCase();
    const entryId = String(entry.id || "").trim().toLowerCase();
    return (entryEmail && matchEmails.has(entryEmail)) || (entryId && matchIds.has(entryId));
  });

  const existingEntry = matchIndex >= 0 ? current[matchIndex] : {};
  const mergedEntry: JsonDeptFacultyEntry = {
    ...existingEntry,
    id: existingEntry.id || updated.id,
    name: updated.fullName,
    fullName: updated.fullName,
    role: updated.designation,
    designation: updated.designation,
    qualification: updated.qualification || existingEntry.qualification || "M.Tech / Ph.D.",
    specialization: updated.specialization || existingEntry.specialization || "Engineering Instruction & Research",
    email: updated.email,
    ...(updated.phone ? { phone: updated.phone } : {}),
    ...(updated.office ? { office: updated.office } : {}),
    ...(updated.bio ? { bio: updated.bio } : {}),
  };

  if (matchIndex >= 0) {
    current[matchIndex] = mergedEntry;
  } else {
    current.push(mergedEntry);
  }

  return current;
}

export function removeDepartmentJsonFacultyMember(
  existingRaw: unknown,
  identifiers: { emails?: string[]; ids?: string[] }
): JsonDeptFacultyEntry[] | null {
  if (!Array.isArray(existingRaw)) return null;
  const emailSet = new Set((identifiers.emails || []).map((e) => e.trim().toLowerCase()).filter(Boolean));
  const idSet = new Set((identifiers.ids || []).map((id) => id.trim().toLowerCase()).filter(Boolean));

  return existingRaw
    .filter((item) => {
      if (!item || typeof item !== "object") return false;
      const entry = item as JsonDeptFacultyEntry;
      const entryEmail = String(entry.email || "").trim().toLowerCase();
      const entryId = String(entry.id || "").trim().toLowerCase();
      if (entryEmail && emailSet.has(entryEmail)) return false;
      if (entryId && idSet.has(entryId)) return false;
      return true;
    })
    .map((item) => ({ ...(item as JsonDeptFacultyEntry) }));
}

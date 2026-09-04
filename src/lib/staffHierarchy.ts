export type StaffCategory = "ACADEMIC" | "ADMINISTRATIVE" | "FINANCE" | "RESIDENTIAL" | "LIBRARY";

export interface RoleConfig {
  role: string;
  allowedDepartments: string[];
  allowedDesignations: string[];
  defaultDesignation: string;
  defaultDepartment: string;
}

export const STAFF_HIERARCHY_MAP: Record<string, RoleConfig> = {
  FACULTY: {
    role: "FACULTY",
    allowedDepartments: [
      "Computer Science & Engineering",
      "CSE (AI & ML)",
      "Civil Engineering",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Applied Sciences & Humanities",
    ],
    allowedDesignations: [
      "Assistant Professor",
      "Associate Professor",
      "Professor",
      "Adjunct Faculty",
      "Guest Lecturer",
    ],
    defaultDepartment: "Computer Science & Engineering",
    defaultDesignation: "Assistant Professor",
  },
  HOD: {
    role: "HOD",
    allowedDepartments: [
      "Computer Science & Engineering",
      "CSE (AI & ML)",
      "Civil Engineering",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Applied Sciences & Humanities",
    ],
    allowedDesignations: ["Professor & HOD", "Associate Professor & HOD"],
    defaultDepartment: "Computer Science & Engineering",
    defaultDesignation: "Professor & HOD",
  },
  LAB_ASSISTANT: {
    role: "LAB_ASSISTANT",
    allowedDepartments: [
      "Computer Science & Engineering",
      "Civil Engineering",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Physics & Chemistry Labs",
    ],
    allowedDesignations: ["Senior Lab Technician", "Lab Assistant", "Technical Instructor"],
    defaultDepartment: "Computer Science & Engineering",
    defaultDesignation: "Lab Assistant",
  },
  CLERK: {
    role: "CLERK",
    allowedDepartments: [
      "Academic Section",
      "Examination Cell",
      "Student Welfare Section",
      "Establishment Branch",
      "Dispatch & Records",
    ],
    allowedDesignations: ["Senior Clerk", "Junior Clerk", "Office Assistant", "Data Entry Operator"],
    defaultDepartment: "Academic Section",
    defaultDesignation: "Junior Clerk",
  },
  REGISTRAR: {
    role: "REGISTRAR",
    allowedDepartments: ["Office of the Registrar", "Administration"],
    allowedDesignations: ["Registrar", "Deputy Registrar", "Assistant Registrar"],
    defaultDepartment: "Office of the Registrar",
    defaultDesignation: "Registrar",
  },
  ACCOUNTANT: {
    role: "ACCOUNTANT",
    allowedDepartments: ["Accounts & Audit", "Finance Branch", "Billing & Cashier Cell"],
    allowedDesignations: ["Chief Accountant", "Accountant", "Cashier", "Auditor"],
    defaultDepartment: "Accounts & Audit",
    defaultDesignation: "Accountant",
  },
  WARDEN: {
    role: "WARDEN",
    allowedDepartments: ["Hostel Administration", "Chief Warden Office", "Girls Hostel Campus", "Boys Hostel Campus"],
    allowedDesignations: ["Chief Warden", "Hostel Warden", "Assistant Warden", "Hostel Supervisor"],
    defaultDepartment: "Hostel Administration",
    defaultDesignation: "Hostel Warden",
  },
  LIBRARIAN: {
    role: "LIBRARIAN",
    allowedDepartments: ["Central Library", "Digital Resource Center"],
    allowedDesignations: ["Head Librarian", "Assistant Librarian", "Library Attendant"],
    defaultDepartment: "Central Library",
    defaultDesignation: "Head Librarian",
  },
  GUARD: {
    role: "GUARD",
    allowedDepartments: ["Campus Security", "Main Gate & Checkposts"],
    allowedDesignations: ["Chief Security Officer", "Security Supervisor", "Campus Guard"],
    defaultDepartment: "Campus Security",
    defaultDesignation: "Campus Guard",
  },
  ADMIN: {
    role: "ADMIN",
    allowedDepartments: ["System Administration", "Executive Office"],
    allowedDesignations: ["System Administrator", "IT Director"],
    defaultDepartment: "System Administration",
    defaultDesignation: "System Administrator",
  },
};
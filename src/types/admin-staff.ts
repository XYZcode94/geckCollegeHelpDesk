export type InstitutionalRole =
  | "FACULTY"
  | "HOD"
  | "WEBMASTER"
  | "LAB_ASSISTANT"
  | "CLERK"
  | "REGISTRAR"
  | "ACCOUNTANT"
  | "WARDEN"
  | "LIBRARIAN"
  | "GUARD"
  | "ADMIN"
  | "SUPER_ADMIN";

export type StaffAccountStatus = "ACTIVE" | "SUSPENDED" | "INACTIVE";

export interface StaffMember {
  id: string;
  fullName: string;
  email: string;
  employeeId: string;
  department: string;
  designation: string;
  phone: string | null;
  role: InstitutionalRole;
  status: StaffAccountStatus;
  hostelScope: string | null;
  mustChangePassword: boolean;
  createdAt: string;
}

export const STAFF_HIERARCHY_MAP: Record<
  InstitutionalRole,
  {
    allowedDepartments: string[];
    allowedDesignations: string[];
  }
> = {
  FACULTY: {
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
      "Lecturer",
    ],
  },
  HOD: {
    allowedDepartments: [
      "Computer Science & Engineering",
      "CSE (AI & ML)",
      "Civil Engineering",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Applied Sciences & Humanities",
    ],
    allowedDesignations: ["Professor & HOD", "Associate Professor & HOD"],
  },
  WEBMASTER: {
    allowedDepartments: [
      "Web Development & Digital Operations",
      "Media & Public Relations Cell",
      "IT Infrastructure Cell",
    ],
    allowedDesignations: [
      "Webmaster & Portal Manager",
      "Content Management Lead",
      "Digital Media Coordinator",
    ],
  },
  LAB_ASSISTANT: {
    allowedDepartments: [
      "Computer Science & Engineering",
      "Civil Engineering",
      "Mechanical Engineering",
      "Electrical Engineering",
      "Physics & Chemistry Labs",
    ],
    allowedDesignations: [
      "Senior Lab Technician",
      "Lab Assistant",
      "Technical Instructor",
    ],
  },
  CLERK: {
    allowedDepartments: [
      "Academic Section",
      "Examination Cell",
      "Student Welfare Section",
      "Establishment Branch",
      "Dispatch & Records",
    ],
    allowedDesignations: [
      "Senior Clerk",
      "Junior Clerk",
      "Office Assistant",
      "Data Entry Operator",
    ],
  },
  REGISTRAR: {
    allowedDepartments: ["Office of the Registrar", "Administration"],
    allowedDesignations: ["Registrar", "Deputy Registrar", "Assistant Registrar"],
  },
  ACCOUNTANT: {
    allowedDepartments: [
      "Accounts & Audit",
      "Finance Branch",
      "Billing & Cashier Cell",
    ],
    allowedDesignations: ["Chief Accountant", "Accountant", "Cashier", "Auditor"],
  },
  WARDEN: {
    allowedDepartments: [
      "Hostel Administration",
      "Chief Warden Office",
      "Girls Hostel Campus",
      "Boys Hostel Campus",
    ],
    allowedDesignations: [
      "Chief Warden",
      "Hostel Warden",
      "Assistant Warden",
      "Hostel Supervisor",
    ],
  },
  LIBRARIAN: {
    allowedDepartments: ["Central Library", "Digital Resource Center"],
    allowedDesignations: [
      "Head Librarian",
      "Assistant Librarian",
      "Library Attendant",
    ],
  },
  GUARD: {
    allowedDepartments: ["Campus Security", "Main Gate & Checkposts"],
    allowedDesignations: [
      "Chief Security Officer",
      "Security Supervisor",
      "Campus Guard",
    ],
  },
  ADMIN: {
    allowedDepartments: ["System Administration", "Executive Office"],
    allowedDesignations: ["System Administrator", "IT Director"],
  },
  SUPER_ADMIN: {
    allowedDepartments: ["System Administration", "Executive Office"],
    allowedDesignations: ["Super Administrator", "Principal", "Director"],
  },
};
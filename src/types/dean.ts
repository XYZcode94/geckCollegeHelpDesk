import type { GrievanceStatus, UrgencyLevel, GrievanceHistoryEntry } from "@/types/client";

export type { GrievanceStatus, UrgencyLevel, GrievanceHistoryEntry };

export interface DepartmentHealth {
  id: string;
  code: string;
  name: string;
  hodName: string;
  hodEmail: string | null;
  facultyCount: number;
  subjectCount: number;
}

export interface DeanMetrics {
  totalDepartments: number;
  totalStudents: number;
  totalFaculty: number;
  escalatedTicketsCount: number;
}

export interface CriticalGrievance {
  id: string;
  ticketNumber: string;
  studentName: string;
  rollNumber: string;
  category: string;
  subcategory?: string | null;
  context?: string | null;
  urgency: UrgencyLevel;
  description: string;
  status: GrievanceStatus;
  adminRemarks?: string | null;
  assignedStaff?: {
    id: string;
    fullName: string;
    designation: string;
    email?: string;
  } | null;
  history?: GrievanceHistoryEntry[];
  createdAt: string;
}

export interface StaffAssignee {
  id: string;
  fullName: string;
  designation: string;
  role: string;
}
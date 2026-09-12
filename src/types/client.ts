export type GrievanceStatus = "PENDING" | "IN_PROGRESS" | "RESOLVED" | "REJECTED" | "ESCALATED";
export type UrgencyLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type BookStatus = "AVAILABLE" | "ISSUED" | "LOST" | "MAINTENANCE";
export type PaymentStatus = "PENDING" | "PARTIAL" | "PAID" | "OVERDUE";

export interface GrievanceHistoryEntry {
  id: string;
  actorRole: string;
  actorName: string;
  fromStatus: GrievanceStatus;
  toStatus: GrievanceStatus;
  remarks: string | null;
  createdAt: string;
}

export interface GrievanceTicketDetail {
  id: string;
  ticketNumber: string;
  studentName: string;
  rollNumber: string;
  studentEmail?: string;
  category: string;
  subcategory?: string | null;
  urgency: UrgencyLevel;
  description: string;
  context?: string | null;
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
  updatedAt?: string;
}
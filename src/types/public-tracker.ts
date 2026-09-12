export type GrievanceStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "REJECTED"
  | "ESCALATED";

export type UrgencyLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface PublicTicketHistory {
  actorRole: string;
  fromStatus: GrievanceStatus;
  toStatus: GrievanceStatus;
  remarks: string | null;
  createdAt: string;
}

export interface PublicTicketData {
  id: string;
  ticketNumber: string;
  studentName: string;
  rollNumber: string;
  category: string;
  subcategory: string | null;
  context: string | null;
  urgency: UrgencyLevel;
  description: string;
  status: GrievanceStatus;
  adminRemarks: string | null;
  createdAt: string;
  history?: PublicTicketHistory[];
}
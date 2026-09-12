import type { GrievanceStatus, UrgencyLevel, GrievanceHistoryEntry } from "@/types/client";

export type FacilityOperationalStatus =
  | "OPERATIONAL"
  | "UNDER_MAINTENANCE"
  | "DEGRADED"
  | "OFFLINE";

export interface CampusFacilityItem {
  id: string;
  facilityId: string;
  facilityName: string;
  status: string; // "Operational", "Under Maintenance", "Degraded", "Offline"
  currentDetail: string | null;
  updatedAt: string;
}

export interface LabTechnicianProfile {
  fullName: string;
  employeeId: string;
  department: string;
  designation: string;
}

export interface LabMetrics {
  totalLabsMonitored: number;
  pendingTicketsCount: number;
  resolvedTicketsCount: number;
}

export interface LabFaultTicket {
  id: string;
  ticketNumber: string;
  studentName?: string;
  rollNumber?: string;
  category: string;
  subcategory: string | null;
  description: string;
  context: string | null;
  urgency: UrgencyLevel;
  status: GrievanceStatus;
  adminRemarks: string | null;
  createdAt: string;
  history?: GrievanceHistoryEntry[];
}
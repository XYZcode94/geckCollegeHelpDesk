import type { GrievanceStatus, UrgencyLevel, GrievanceHistoryEntry } from "@/types/client";

export interface HostelFacility {
  id: string;
  name: string;
  code: string;
  capacity: number;
  type: "BOYS" | "GIRLS" | "COED";
}

export interface ResidentStudent {
  id: string;
  rollNo: string;
  fullName: string;
  email: string;
  phone: string | null;
  gender: "MALE" | "FEMALE";
  department: string;
  currentSemester: number;
  hostelName: string;
  roomNumber: string | null;
  guardianName: string | null;
  guardianPhone: string | null;
  emergencyContact: string | null;
}

export interface MessMenuDay {
  id: string;
  hostelCode: string;
  dayOfWeek: "MONDAY" | "TUESDAY" | "WEDNESDAY" | "THURSDAY" | "FRIDAY" | "SATURDAY" | "SUNDAY";
  breakfast: string;
  lunch: string;
  snacks: string | null;
  dinner: string;
  specialNote: string | null;
}

export interface HostelMetrics {
  monitoredHostelsCount: number;
  totalCapacity: number;
  totalResidents: number;
  pendingTicketsCount: number;
  resolvedTicketsCount: number;
}

export interface HostelTicket {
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
  createdAt: string;
  history?: GrievanceHistoryEntry[];
}
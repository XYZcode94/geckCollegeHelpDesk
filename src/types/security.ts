export type VisitorStatus = "INSIDE" | "CHECKED_OUT";
export type IncidentSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type IncidentStatus = "OPEN" | "INVESTIGATING" | "RESOLVED" | "CLOSED";

export interface VisitorLogItem {
  id: string;
  visitorName: string;
  visitorPhone: string;
  purpose: string;
  whomToMeet: string;
  idProofType: string | null;
  idProofNumber: string | null;
  vehicleNumber: string | null;
  gateNumber: string;
  status: VisitorStatus;
  entryTime: string;
  exitTime: string | null;
  remarks: string | null;
  recordedBy?: {
    id: string;
    fullName: string;
    designation: string;
  } | null;
}

export interface SecurityIncidentItem {
  id: string;
  incidentNumber: string;
  title: string;
  location: string;
  severity: IncidentSeverity;
  description: string;
  status: IncidentStatus;
  createdAt: string;
  reportedBy?: {
    id: string;
    fullName: string;
    designation: string;
    role: string;
  } | null;
}

export interface SecurityMetrics {
  activeVisitorsCount: number;
  todayTotalEntries: number;
  openIncidentsCount: number;
}
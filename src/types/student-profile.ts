import type { GrievanceStatus, UrgencyLevel } from "@/types/client";

export type ResidenceType = "DAY_SCHOLAR" | "HOSTELLER";
export type AdmissionType = "REGULAR" | "LATERAL_ENTRY";

export interface StudentProfileData {
  id: string;
  fullName: string;
  regNo: string;
  rollNo: string;
  email: string;
  phone: string | null;
  profileImage: string | null;
  gender: "MALE" | "FEMALE" | null;
  department: string;
  branch: string;
  admissionType: AdmissionType;
  admissionYear: number;
  currentSemester: number;
  academicYear: string;
  residenceType: ResidenceType;
  hostelName: string | null;
  roomNumber: string | null;
  currentAddress: string | null;
  permanentAddress: string | null;
  guardianName: string | null;
  guardianPhone: string | null;
  bloodGroup: string | null;
  medicalIssues: string | null;
  emergencyContact: string | null;
  status: "ACTIVE" | "INACTIVE" | "SUSPENDED";
}

export interface StudentRecentComplaint {
  id: string;
  ticketNumber: string;
  category: string;
  context: string | null;
  status: GrievanceStatus;
  urgency: UrgencyLevel;
  createdAt: string;
}

export interface StudentProfileResponse {
  success: boolean;
  student: StudentProfileData;
  recentComplaints: StudentRecentComplaint[];
  totalComplaints: number;
}
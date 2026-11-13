export const TIMETABLE_ADMISSION_BATCHES = ["2023", "2024", "2025", "2026"] as const;
export const TIMETABLE_ACADEMIC_YEARS = ["2026-2027"] as const;
export const TIMETABLE_DAYS = [
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
] as const;

export type TimetableDay = (typeof TIMETABLE_DAYS)[number];

export interface TimetablePeriodInput {
  day: TimetableDay;
  slot: number;
  time: string;
  subject: string;
  code: string;
  faculty: string;
  room: string;
  isLab: boolean;
}

export interface TimetableInput {
  branch: string;
  academicYear: string;
  admissionBatch: string | null;
  semester: number;
  effectiveFrom: string | null;
  classCoordinator: string | null;
  roomNo: string | null;
  pdfUrl: string | null;
  pdfName: string | null;
  isVerified: boolean;
  periods: TimetablePeriodInput[];
}

export interface TimetableRecord {
  id: string;
  sourceKey: string | null;
  academicYear: string;
  admissionBatch: string | null;
  semester: number;
  effectiveFrom: string | null;
  classCoordinator: string | null;
  roomNo: string | null;
  pdfUrl: string | null;
  pdfName: string | null;
  isVerified: boolean;
  isPublished: boolean;
  archivedAt: string | null;
  department: { code: string; name: string };
  periods: TimetablePeriodInput[];
}

export interface TimetableFilterOptions {
  academicYears: string[];
  admissionBatches: string[];
}

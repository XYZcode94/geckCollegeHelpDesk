export const ACADEMIC_BRANCHES = [
  "CSE",
  "AIML",
  "ECE",
  "EE",
  "MECH",
  "CIVIL",
] as const;

export const ACADEMIC_SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export type AcademicBranch = (typeof ACADEMIC_BRANCHES)[number];
export type AcademicDocumentCategory = "SYLLABUS" | "PYQ" | "MIDSEM";

export interface AcademicDocumentListItem {
  id: string;
  courseCode: string | null;
  title: string;
  branch: AcademicBranch;
  semesters: number[];
  category: AcademicDocumentCategory;
  admissionBatch: string | null;
  examYear: number | null;
  academicYear: string | null;
  examType: string | null;
  fileUrl: string | null;
  fileName: string | null;
  fileType: string | null;
  fileSizeBytes: number | null;
  fileSizeDisplay: string | null;
  isVerified: boolean;
}

export function getAcademicDocumentYear(
  document: Pick<
    AcademicDocumentListItem,
    "category" | "admissionBatch" | "examYear" | "academicYear"
  >
) {
  if (document.category === "SYLLABUS") return document.admissionBatch;
  if (document.category === "PYQ") return document.examYear?.toString() || null;
  return document.academicYear;
}

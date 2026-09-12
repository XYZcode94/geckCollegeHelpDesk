export type CourseType =
  | "PROGRAM_CORE"
  | "PROGRAM_ELECTIVE"
  | "OPEN_ELECTIVE"
  | "LABORATORY"
  | "PROJECT_WORK"
  | "MANDATORY_NON_CREDIT";

export interface AvailableSubject {
  id: string;
  code: string;
  name: string;
  credits: number;
  type: CourseType;
  semester: number;
  department: string;
  syllabusSnippet?: string;
  prerequisiteCode?: string | null;
  capacity?: number;
  enrolledCount?: number;
  electiveGroup?: string | null; // e.g. "PE-I", "OE-II"
}

export interface EnrollmentState {
  academicYear: string;
  semester: number;
  minCredits: number;
  maxCredits: number;
  isRegistrationOpen: boolean;
  registrationDeadline: string;
  selectedSubjectIds: string[];
  isConfirmed: boolean;
  advisorName?: string;
}

export interface CourseRegistrationSlip {
  registrationId: string;
  studentName: string;
  rollNo: string;
  regNo: string;
  department: string;
  branch: string;
  semester: number;
  academicYear: string;
  submissionDate: string;
  totalCredits: number;
  subjects: {
    code: string;
    name: string;
    credits: number;
    type: CourseType;
  }[];
}
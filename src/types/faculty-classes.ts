export type GradeLetter =
  | "O"   // Outstanding (90-100) -> 10.0
  | "A+"  // Excellent (80-89)   -> 9.0
  | "A"   // Very Good (70-79)   -> 8.0
  | "B+"  // Good (60-69)        -> 7.0
  | "B"   // Above Average (50-59)-> 6.0
  | "C"   // Average (45-49)     -> 5.0
  | "P"   // Pass (40-44)        -> 4.0
  | "F"   // Fail (<40)          -> 0.0
  | "AB"; // Absent              -> 0.0

export interface TeachingSubject {
  id: string;
  code: string;
  name: string;
  semester: number;
}

export interface StudentScoreEntry {
  studentId: string;
  rollNo: string;
  regNo: string;
  fullName: string;
  department: string;
  currentSemester: number;
  internalMarks: number; // Max 30
  midTermMarks: number;  // Max 20
  endSemMarks: number;   // Max 50
  totalMarks: number;    // Calculated (100 Max)
  gradeLetter: GradeLetter;
  gradePoint: number;
  isLocked: boolean;
}

export interface FacultyClassesResponse {
  departments: string[];
  subjects: TeachingSubject[];
  students: {
    id: string;
    rollNo: string;
    regNo: string;
    fullName: string;
    email: string;
    department: string;
    branch: string;
    currentSemester: number;
    academicYear: string;
  }[];
}
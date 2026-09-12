import type { GradeLetter } from "@/types/faculty-classes";

export interface GradeComputation {
  total: number;
  gradeLetter: GradeLetter;
  gradePoint: number;
}

export function computeGrade(
  internal: number,
  midTerm: number,
  endSem: number
): GradeComputation {
  const safeInternal = Math.min(30, Math.max(0, internal || 0));
  const safeMid = Math.min(20, Math.max(0, midTerm || 0));
  const safeEnd = Math.min(50, Math.max(0, endSem || 0));

  const total = Math.round((safeInternal + safeMid + safeEnd) * 10) / 10;

  if (total >= 90) return { total, gradeLetter: "O", gradePoint: 10.0 };
  if (total >= 80) return { total, gradeLetter: "A+", gradePoint: 9.0 };
  if (total >= 70) return { total, gradeLetter: "A", gradePoint: 8.0 };
  if (total >= 60) return { total, gradeLetter: "B+", gradePoint: 7.0 };
  if (total >= 50) return { total, gradeLetter: "B", gradePoint: 6.0 };
  if (total >= 45) return { total, gradeLetter: "C", gradePoint: 5.0 };
  if (total >= 40) return { total, gradeLetter: "P", gradePoint: 4.0 };

  return { total, gradeLetter: "F", gradePoint: 0.0 };
}
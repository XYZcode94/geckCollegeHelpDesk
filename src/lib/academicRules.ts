export type AdmissionType = "REGULAR" | "LATERAL_ENTRY";

export const ADMISSION_SEMESTER_MAP: Record<string, Record<AdmissionType, number>> = {
  "2026": { REGULAR: 1, LATERAL_ENTRY: 3 },
  "2025": { REGULAR: 3, LATERAL_ENTRY: 5 },
  "2024": { REGULAR: 5, LATERAL_ENTRY: 7 },
  "2023": { REGULAR: 7, LATERAL_ENTRY: 7 },
};

export function getEligibleSemester(year: string, type: AdmissionType): number {
  return ADMISSION_SEMESTER_MAP[year]?.[type] ?? (type === "LATERAL_ENTRY" ? 3 : 1);
}
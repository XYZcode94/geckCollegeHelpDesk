import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { ACADEMIC_BRANCHES } from "@/types/academic-document";
import {
  TIMETABLE_ADMISSION_BATCHES,
  TIMETABLE_DAYS,
} from "@/types/timetable";

const nullableText = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .nullable()
    .transform((value) => value || null);

function isSafeDocumentUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

function isPdfUrl(value: string) {
  try {
    const url = value.startsWith("/") ? new URL(value, "https://local.invalid") : new URL(value);
    return url.pathname.toLowerCase().endsWith(".pdf");
  } catch {
    return false;
  }
}

const timetablePeriodSchema = z.object({
  day: z.enum(TIMETABLE_DAYS),
  slot: z.number().int().min(1).max(20),
  time: z.string().trim().min(1).max(80),
  subject: z.string().trim().min(1).max(240),
  code: z.string().trim().min(1).max(80),
  faculty: z.string().trim().min(1).max(160),
  room: z.string().trim().min(1).max(120),
  isLab: z.boolean().default(false),
});

const timetableFieldsSchema = z.object({
  branch: z.enum(ACADEMIC_BRANCHES),
  academicYear: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{4}$/, "Academic year must use YYYY-YYYY format.")
    .refine((value) => Number(value.slice(5)) === Number(value.slice(0, 4)) + 1, {
      message: "Academic year must contain consecutive calendar years.",
    }),
  admissionBatch: z
    .enum(TIMETABLE_ADMISSION_BATCHES)
    .nullable(),
  semester: z.number().int().min(1).max(8),
  effectiveFrom: nullableText(80),
  classCoordinator: nullableText(160),
  roomNo: nullableText(120),
  pdfUrl: z
    .string()
    .trim()
    .max(2048)
    .nullable()
    .transform((value) => value || null)
    .refine((value) => !value || (isSafeDocumentUrl(value) && isPdfUrl(value)), {
      message: "PDF URL must be a relative PDF path or HTTPS PDF URL.",
    }),
  pdfName: nullableText(255),
  isVerified: z.boolean().default(false),
  periods: z.array(timetablePeriodSchema).max(120),
});

function validateUniquePeriodSlots(
  timetable: { periods: Array<{ day: string; slot: number }> },
  context: z.RefinementCtx
) {
  const slots = new Set<string>();
  for (const period of timetable.periods) {
    const key = `${period.day}:${period.slot}`;
    if (slots.has(key)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["periods"],
        message: `Slot ${period.slot} is duplicated on ${period.day}.`,
      });
      return;
    }
    slots.add(key);
  }
}

export const timetableInputSchema = timetableFieldsSchema.superRefine(validateUniquePeriodSlots);

export const timetableCreateInputSchema = timetableFieldsSchema
  .extend({ admissionBatch: z.enum(TIMETABLE_ADMISSION_BATCHES) })
  .superRefine(validateUniquePeriodSlots);

export const timetableFilterSchema = z.object({
  academicYear: z.string().regex(/^\d{4}-\d{4}$/).optional(),
  admissionBatch: z.string().regex(/^\d{4}$/).optional(),
});

export function buildPublicTimetableWhere(
  filters: z.infer<typeof timetableFilterSchema>
): Prisma.TimetableWhereInput {
  return {
    isPublished: true,
    archivedAt: null,
    isVerified: true,
    pdfUrl: { not: null },
    periods: { some: {} },
    admissionBatch: filters.admissionBatch
      ? filters.admissionBatch
      : { in: [...TIMETABLE_ADMISSION_BATCHES] },
    ...(filters.academicYear ? { academicYear: filters.academicYear } : {}),
  };
}

export function canPublishTimetable(timetable: {
  academicYear: string;
  admissionBatch: string | null;
  isVerified: boolean;
  pdfUrl: string | null;
  periods: unknown[];
}) {
  return Boolean(
    /^\d{4}-\d{4}$/.test(timetable.academicYear) &&
      Number(timetable.academicYear.slice(5)) === Number(timetable.academicYear.slice(0, 4)) + 1 &&
      timetable.admissionBatch &&
      TIMETABLE_ADMISSION_BATCHES.some((batch) => batch === timetable.admissionBatch) &&
      timetable.isVerified &&
      timetable.pdfUrl &&
      timetable.periods.length > 0
  );
}

export function canManageTimetableDepartment(
  role: string,
  managerDepartmentId: string | null,
  timetableDepartmentId: string | null
) {
  return role !== "HOD" || Boolean(
    managerDepartmentId &&
      timetableDepartmentId &&
      managerDepartmentId === timetableDepartmentId
  );
}

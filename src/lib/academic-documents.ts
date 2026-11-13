import { z } from "zod";
import {
  ACADEMIC_BRANCHES,
} from "@/types/academic-document";

const nullableText = (maxLength: number) =>
  z
    .string()
    .trim()
    .max(maxLength)
    .nullable()
    .optional()
    .transform((value) => value || null);

function isSafeDocumentUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) return true;

  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

export const academicDocumentInputSchema = z
  .object({
    title: z.string().trim().min(1).max(240),
    courseCode: nullableText(80),
    branch: z.enum(ACADEMIC_BRANCHES),
    semesters: z
      .array(z.number().int().min(1).max(8))
      .min(1)
      .max(8)
      .refine((values) => new Set(values).size === values.length),
    category: z.enum(["SYLLABUS", "PYQ", "MIDSEM"]),
    admissionBatch: nullableText(20).refine(
      (value) => value === null || /^\d{4}$/.test(value),
      "Admission batch must be a four-digit admission year."
    ),
    examYear: z.number().int().min(1950).max(2100).nullable().optional(),
    academicYear: nullableText(20),
    examType: nullableText(80),
    fileUrl: z
      .string()
      .trim()
      .max(2048)
      .nullable()
      .optional()
      .refine((value) => !value || isSafeDocumentUrl(value), "File URL must be a relative path or HTTPS URL."),
    fileName: nullableText(255),
    fileType: nullableText(30),
    fileSizeBytes: z.number().int().nonnegative().nullable().optional(),
    fileSizeDisplay: nullableText(40),
    isVerified: z.boolean().default(false),
    isPublished: z.boolean().default(false),
  })
  .superRefine((document, context) => {
    const categoryYearFields = {
      SYLLABUS: [document.admissionBatch, document.examYear, document.academicYear],
      PYQ: [document.examYear, document.admissionBatch, document.academicYear],
      MIDSEM: [document.academicYear, document.admissionBatch, document.examYear],
    } as const;
    const [requiredYear, ...unusedYears] = categoryYearFields[document.category];

    if (unusedYears.some((value) => value !== null && value !== undefined)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["category"],
        message: "Year metadata must match the selected document category.",
      });
    }

    if (document.isPublished) {
      if (!requiredYear) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["category"],
          message: "The category-specific year is required before publishing.",
        });
      }
      if (!document.fileUrl || !document.isVerified) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["isPublished"],
          message: "Verify the document link before publishing.",
        });
      }
    }
  });

export type AcademicDocumentInput = z.infer<typeof academicDocumentInputSchema>;

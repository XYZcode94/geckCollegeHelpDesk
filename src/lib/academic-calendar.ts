import { z } from "zod";
import type { Prisma } from "@prisma/client";

export const LEGACY_2026_FEATURED_EVENTS: Record<string, { order: number; category: string }> = {
  "h-03": { order: 1, category: "Gazetted" },
  "h-07": { order: 2, category: "Vacation" },
  "h-09": { order: 3, category: "State Day" },
  "h-08": { order: 4, category: "Gazetted" },
  "h-14": { order: 5, category: "National" },
};

const nullableText = (maxLength: number) =>
  z.string().trim().max(maxLength).nullable().transform((value) => value || null);

function isSafePdfUrl(value: string) {
  const isRelativePath = value.startsWith("/") && !value.startsWith("//");
  if (!isRelativePath && !/^https:\/\//i.test(value)) return false;
  try {
    const url = isRelativePath ? new URL(value, "https://local.invalid") : new URL(value);
    return (
      (isRelativePath || url.protocol === "https:") &&
      url.pathname.toLowerCase().endsWith(".pdf")
    );
  } catch {
    return false;
  }
}

const academicCalendarEventSchema = z.object({
  dateLabel: z.string().trim().min(1).max(120),
  nameHindi: z.string().trim().min(1).max(240),
  nameEnglish: z.string().trim().min(1).max(240),
  month: z.string().trim().min(1).max(40),
  isVacation: z.boolean().default(false),
  category: nullableText(80),
  isFeatured: z.boolean().default(false),
  featuredOrder: z.number().int().min(1).max(250).nullable(),
}).superRefine((event, context) => {
  if (event.isFeatured !== (event.featuredOrder !== null)) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["featuredOrder"],
      message: "Featured events must have an order, and other events must not.",
    });
  }
});

export const academicCalendarInputSchema = z.object({
  calendarYear: z.number().int().min(1900).max(2200),
  title: z.string().trim().min(1).max(180),
  sourceLabel: nullableText(180),
  pdfUrl: z
    .string()
    .trim()
    .max(2048)
    .nullable()
    .transform((value) => value || null)
    .refine((value) => !value || isSafePdfUrl(value), {
      message: "PDF URL must be a relative PDF path or HTTPS PDF URL.",
    }),
  pdfName: nullableText(255),
  pdfVerified: z.boolean().default(false),
  isVerified: z.boolean().default(false),
  events: z.array(academicCalendarEventSchema).max(250),
}).superRefine((calendar, context) => {
  if (!calendar.pdfUrl && calendar.pdfVerified) {
    context.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["pdfVerified"],
      message: "A calendar PDF must be attached before it can be verified.",
    });
  }
});

export const academicCalendarFilterSchema = z.object({
  year: z
    .string()
    .regex(/^\d{4}$/)
    .transform(Number)
    .refine((year) => year >= 1900 && year <= 2200)
    .optional(),
});

export function buildPublicAcademicCalendarWhere(
  filters: z.infer<typeof academicCalendarFilterSchema>
): Prisma.AcademicCalendarWhereInput {
  return {
    isPublished: true,
    isVerified: true,
    archivedAt: null,
    ...(filters.year ? { calendarYear: filters.year } : {}),
  };
}

export function canPublishAcademicCalendar(calendar: {
  calendarYear: number;
  isVerified: boolean;
  events: Array<{
    dateLabel: string;
    nameHindi: string;
    nameEnglish: string;
    month: string;
  }>;
}) {
  return Boolean(
    Number.isInteger(calendar.calendarYear) &&
      calendar.calendarYear >= 1900 &&
      calendar.calendarYear <= 2200 &&
      calendar.isVerified &&
      calendar.events.length > 0 &&
      calendar.events.every(
        (event) => event.dateLabel.trim() && event.nameHindi.trim() &&
          event.nameEnglish.trim() && event.month.trim()
      )
  );
}

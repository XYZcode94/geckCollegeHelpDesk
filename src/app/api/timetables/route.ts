import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { buildPublicTimetableWhere, timetableFilterSchema } from "@/lib/timetables";
import {
  TIMETABLE_ACADEMIC_YEARS,
  TIMETABLE_ADMISSION_BATCHES,
} from "@/types/timetable";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const rawAcademicYear = url.searchParams.get("academicYear");
    const rawAdmissionBatch = url.searchParams.get("admissionBatch");
    const parsedFilters = timetableFilterSchema.safeParse({
      academicYear: rawAcademicYear && rawAcademicYear !== "ALL" ? rawAcademicYear : undefined,
      admissionBatch: rawAdmissionBatch && rawAdmissionBatch !== "ALL" ? rawAdmissionBatch : undefined,
    });

    if (!parsedFilters.success) {
      return NextResponse.json(
        { success: false, message: parsedFilters.error.issues[0]?.message || "Invalid timetable filters." },
        { status: 400 }
      );
    }

    const where = buildPublicTimetableWhere(parsedFilters.data);

    const [records, available] = await Promise.all([
      prisma.timetable.findMany({
        where,
        include: {
          department: { select: { code: true, name: true } },
          periods: { orderBy: [{ day: "asc" }, { slot: "asc" }] },
        },
        orderBy: [{ academicYear: "desc" }, { semester: "asc" }, { createdAt: "desc" }],
      }),
      prisma.timetable.findMany({
        where: { isPublished: true, archivedAt: null },
        distinct: ["academicYear", "admissionBatch"],
        select: { academicYear: true, admissionBatch: true },
      }),
    ]);

    const academicYears = [...new Set([
      ...TIMETABLE_ACADEMIC_YEARS,
      ...available.map(({ academicYear }) => academicYear),
    ])].sort((a, b) => b.localeCompare(a));
    const admissionBatches = [...new Set([
      ...TIMETABLE_ADMISSION_BATCHES,
      ...available.flatMap(({ admissionBatch }) => admissionBatch ? [admissionBatch] : []),
    ])].sort();

    return NextResponse.json({
      success: true,
      timetables: records,
      filters: { academicYears, admissionBatches },
    });
  } catch (error) {
    console.error("Public timetables GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load published timetables." },
      { status: 500 }
    );
  }
}

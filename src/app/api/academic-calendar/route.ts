import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  academicCalendarFilterSchema,
  buildPublicAcademicCalendarWhere,
} from "@/lib/academic-calendar";

export const dynamic = "force-dynamic";

const calendarInclude = {
  events: {
    orderBy: [{ sortOrder: "asc" as const }, { id: "asc" as const }],
  },
};

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const rawYear = url.searchParams.get("year");
    const parsedFilters = academicCalendarFilterSchema.safeParse({
      year: rawYear && rawYear !== "ALL" ? rawYear : undefined,
    });

    if (!parsedFilters.success) {
      return NextResponse.json(
        {
          success: false,
          message: parsedFilters.error.issues[0]?.message || "Invalid academic calendar filter.",
        },
        { status: 400 }
      );
    }

    const where = buildPublicAcademicCalendarWhere(parsedFilters.data);
    const [calendars, availableCalendars] = await Promise.all([
      prisma.academicCalendar.findMany({
        where,
        include: calendarInclude,
        orderBy: { calendarYear: "desc" },
      }),
      prisma.academicCalendar.findMany({
        where: buildPublicAcademicCalendarWhere({}),
        select: { calendarYear: true },
        orderBy: { calendarYear: "desc" },
      }),
    ]);

    return NextResponse.json({
      success: true,
      calendars: calendars.map((calendar) => ({
        id: calendar.id,
        calendarYear: calendar.calendarYear,
        title: calendar.title,
        sourceLabel: calendar.sourceLabel,
        pdfUrl: calendar.pdfVerified ? calendar.pdfUrl : null,
        pdfName: calendar.pdfVerified ? calendar.pdfName : null,
        pdfVerified: calendar.pdfVerified,
        isVerified: calendar.isVerified,
        isPublished: calendar.isPublished,
        archivedAt: calendar.archivedAt,
        events: calendar.events,
      })),
      filters: {
        years: [...new Set(availableCalendars.map(({ calendarYear }) => calendarYear))],
      },
    });
  } catch (error) {
    console.error("Public academic calendar GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load published academic calendars." },
      { status: 500 }
    );
  }
}

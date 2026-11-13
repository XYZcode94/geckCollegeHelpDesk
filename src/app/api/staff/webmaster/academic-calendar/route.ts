import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { requireAuthorization } from "@/lib/authorization";
import prisma from "@/lib/prisma";
import {
  academicCalendarInputSchema,
  canPublishAcademicCalendar,
} from "@/lib/academic-calendar";

export const dynamic = "force-dynamic";

const calendarInclude = {
  events: {
    orderBy: [{ sortOrder: "asc" as const }, { id: "asc" as const }],
  },
};

function isAuthorizationError(error: unknown) {
  return error instanceof Error &&
    ["UNAUTHORIZED", "FORBIDDEN_ROLE", "FORBIDDEN_PERMISSION"].includes(error.message);
}

function authorizationResponse(error: unknown) {
  const status = error instanceof Error && error.message === "UNAUTHORIZED" ? 401 : 403;
  return NextResponse.json(
    { success: false, message: status === 401 ? "Unauthorized." : "Forbidden." },
    { status }
  );
}

function validationResponse(error: { issues: Array<{ message: string }> }) {
  return NextResponse.json(
    { success: false, message: error.issues[0]?.message || "Invalid academic calendar." },
    { status: 400 }
  );
}

function isUniqueConstraintError(error: unknown) {
  return error !== null &&
    typeof error === "object" &&
    "code" in error &&
    error.code === "P2002";
}

function buildCalendarData(
  input: ReturnType<typeof academicCalendarInputSchema.parse>
): Prisma.AcademicCalendarCreateInput {
  return {
    calendarYear: input.calendarYear,
    title: input.title,
    sourceLabel: input.sourceLabel,
    pdfUrl: input.pdfUrl,
    pdfName: input.pdfName,
    pdfVerified: Boolean(input.pdfUrl && input.pdfVerified),
    isVerified: input.isVerified,
    events: {
      create: input.events.map((event, sortOrder) => ({
        ...event,
        sortOrder,
      })),
    },
  };
}

async function getManagerAuth() {
  return requireAuthorization({ requiredPermissions: ["academic-calendar.manage"] });
}

export async function GET() {
  try {
    await getManagerAuth();
    const calendars = await prisma.academicCalendar.findMany({
      include: calendarInclude,
      orderBy: [{ calendarYear: "desc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ success: true, calendars });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    console.error("Webmaster academic calendars GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load academic calendars." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await getManagerAuth();
    const body = await request.json().catch(() => null);
    const parsed = academicCalendarInputSchema.safeParse(body);
    if (!parsed.success) return validationResponse(parsed.error);

    const calendar = await prisma.academicCalendar.create({
      data: buildCalendarData(parsed.data),
      include: calendarInclude,
    });
    return NextResponse.json({ success: true, calendar }, { status: 201 });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { success: false, message: "A calendar already exists for that year." },
        { status: 409 }
      );
    }
    console.error("Webmaster academic calendars POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create academic calendar." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    await getManagerAuth();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Academic calendar ID is required." }, { status: 400 });
    }
    const current = await prisma.academicCalendar.findUnique({
      where: { id },
      select: { id: true, pdfUrl: true },
    });
    if (!current) {
      return NextResponse.json({ success: false, message: "Academic calendar not found." }, { status: 404 });
    }

    const body = await request.json().catch(() => null);
    const parsed = academicCalendarInputSchema.safeParse(body);
    if (!parsed.success) return validationResponse(parsed.error);

    const input = parsed.data;
    const calendar = await prisma.academicCalendar.update({
      where: { id },
      data: {
        calendarYear: input.calendarYear,
        title: input.title,
        sourceLabel: input.sourceLabel,
        pdfUrl: input.pdfUrl,
        pdfName: input.pdfName,
        pdfVerified: Boolean(
          input.pdfUrl &&
            input.pdfUrl === current.pdfUrl &&
            input.pdfVerified
        ),
        isVerified: input.isVerified,
        isPublished: false,
        events: {
          deleteMany: {},
          create: input.events.map((event, sortOrder) => ({
            ...event,
            sortOrder,
          })),
        },
      },
      include: calendarInclude,
    });
    return NextResponse.json({ success: true, calendar });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    if (isUniqueConstraintError(error)) {
      return NextResponse.json(
        { success: false, message: "A calendar already exists for that year." },
        { status: 409 }
      );
    }
    console.error("Webmaster academic calendars PUT error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update academic calendar." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    await getManagerAuth();
    const id = new URL(request.url).searchParams.get("id");
    const body = await request.json().catch(() => null);
    const actions = ["publish", "unpublish", "archive", "restore"] as const;
    if (!id || !actions.includes(body?.action)) {
      return NextResponse.json(
        { success: false, message: "Academic calendar ID and a valid action are required." },
        { status: 400 }
      );
    }

    const current = await prisma.academicCalendar.findUnique({
      where: { id },
      include: { events: true },
    });
    if (!current) {
      return NextResponse.json({ success: false, message: "Academic calendar not found." }, { status: 404 });
    }

    let data: Prisma.AcademicCalendarUpdateInput;
    if (body.action === "publish") {
      if (!canPublishAcademicCalendar(current)) {
        return NextResponse.json(
          { success: false, message: "Verify the calendar and add at least one complete holiday before publishing." },
          { status: 400 }
        );
      }
      data = { isPublished: true, archivedAt: null };
    } else if (body.action === "unpublish") {
      data = { isPublished: false };
    } else if (body.action === "archive") {
      data = { isPublished: false, archivedAt: new Date() };
    } else {
      data = { archivedAt: null, isPublished: false };
    }

    const calendar = await prisma.academicCalendar.update({
      where: { id },
      data,
      include: calendarInclude,
    });
    return NextResponse.json({ success: true, calendar });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    console.error("Webmaster academic calendars PATCH error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update academic calendar state." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    await getManagerAuth();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Academic calendar ID is required." }, { status: 400 });
    }
    const current = await prisma.academicCalendar.findUnique({
      where: { id },
      select: { isPublished: true },
    });
    if (!current) {
      return NextResponse.json({ success: false, message: "Academic calendar not found." }, { status: 404 });
    }
    if (current.isPublished) {
      return NextResponse.json(
        { success: false, message: "Unpublish or archive the calendar before deleting it." },
        { status: 400 }
      );
    }

    await prisma.academicCalendar.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    console.error("Webmaster academic calendars DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete academic calendar." },
      { status: 500 }
    );
  }
}

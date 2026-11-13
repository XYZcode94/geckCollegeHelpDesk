import { NextResponse } from "next/server";
import { requireAuthorization, type AuthorizedStaffContext } from "@/lib/authorization";
import {
  timetableInputSchema,
  timetableCreateInputSchema,
  canPublishTimetable,
  canManageTimetableDepartment,
} from "@/lib/timetables";
import prisma from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export const dynamic = "force-dynamic";

const timetableInclude = {
  department: { select: { code: true, name: true } },
  periods: { orderBy: [{ day: "asc" as const }, { slot: "asc" as const }] },
};

async function getManagerAuth() {
  return requireAuthorization({ requiredPermissions: ["timetable.manage"] });
}

async function getHodDepartment(auth: AuthorizedStaffContext) {
  if (auth.session.role !== "HOD") return null;
  const staff = await prisma.staff.findUnique({
    where: { id: auth.session.staffId },
    select: {
      headedDepartment: { select: { id: true, code: true } },
      primaryDepartment: { select: { id: true, code: true } },
    },
  });
  return staff?.headedDepartment || staff?.primaryDepartment || null;
}

async function canAccessTimetable(auth: AuthorizedStaffContext, id: string) {
  const department = await getHodDepartment(auth);
  const timetable = await prisma.timetable.findUnique({
    where: { id },
    select: { departmentId: true },
  });
  return canManageTimetableDepartment(
    auth.session.role,
    department?.id ?? null,
    timetable?.departmentId ?? null
  );
}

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
    { success: false, message: error.issues[0]?.message || "Invalid timetable." },
    { status: 400 }
  );
}

function buildTimetableData(
  input: ReturnType<typeof timetableInputSchema.parse>,
  departmentId: string
): Prisma.TimetableCreateInput {
  return {
    department: { connect: { id: departmentId } },
    academicYear: input.academicYear,
    admissionBatch: input.admissionBatch,
    semester: input.semester,
    effectiveFrom: input.effectiveFrom,
    classCoordinator: input.classCoordinator,
    roomNo: input.roomNo,
    pdfUrl: input.pdfUrl,
    pdfName: input.pdfName,
    isVerified: input.isVerified,
  };
}

async function findDepartmentId(branch: string) {
  const department = await prisma.department.findUnique({
    where: { code: branch },
    select: { id: true },
  });
  return department?.id ?? null;
}

async function hodCanManageBranch(auth: AuthorizedStaffContext, branch: string) {
  const department = await getHodDepartment(auth);
  const targetDepartmentId = await findDepartmentId(branch);
  return canManageTimetableDepartment(
    auth.session.role,
    department?.id ?? null,
    targetDepartmentId
  );
}

export async function GET() {
  try {
    const auth = await getManagerAuth();
    const hodDepartment = await getHodDepartment(auth);
    if (auth.session.role === "HOD" && !hodDepartment) {
      return NextResponse.json({ success: false, message: "No department is assigned to this HOD." }, { status: 403 });
    }
    const where: Prisma.TimetableWhereInput = hodDepartment
      ? { departmentId: hodDepartment.id }
      : {};

    const [timetables, departments] = await Promise.all([
      prisma.timetable.findMany({
        where,
        include: timetableInclude,
        orderBy: [{ academicYear: "desc" }, { semester: "asc" }, { createdAt: "desc" }],
      }),
      prisma.department.findMany({
        where: hodDepartment ? { id: hodDepartment.id } : undefined,
        select: { id: true, code: true, name: true },
        orderBy: { name: "asc" },
      }),
    ]);

    return NextResponse.json({ success: true, timetables, departments });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    console.error("Webmaster timetables GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load timetables." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await getManagerAuth();
    const body = await request.json().catch(() => null);
    const parsed = timetableCreateInputSchema.safeParse(body);
    if (!parsed.success) return validationResponse(parsed.error);
    if (!(await hodCanManageBranch(auth, parsed.data.branch))) {
      return NextResponse.json({ success: false, message: "Forbidden department scope." }, { status: 403 });
    }

    const departmentId = await findDepartmentId(parsed.data.branch);
    if (!departmentId) {
      return NextResponse.json({ success: false, message: "Department not found." }, { status: 400 });
    }
    const timetable = await prisma.timetable.create({
      data: {
        ...buildTimetableData(parsed.data, departmentId),
        periods: { create: parsed.data.periods },
      },
      include: timetableInclude,
    });
    return NextResponse.json({ success: true, timetable }, { status: 201 });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    console.error("Webmaster timetables POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create timetable." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await getManagerAuth();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Timetable ID is required." }, { status: 400 });
    }

    const current = await prisma.timetable.findUnique({
      where: { id },
      select: { id: true, sourceKey: true, admissionBatch: true, departmentId: true },
    });
    if (!current) {
      return NextResponse.json({ success: false, message: "Timetable not found." }, { status: 404 });
    }
    if (!(await canAccessTimetable(auth, id))) {
      return NextResponse.json({ success: false, message: "Forbidden department scope." }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    const parsed = timetableInputSchema.safeParse(body);
    if (!parsed.success) return validationResponse(parsed.error);
    if (
      !parsed.data.admissionBatch &&
      !(current.sourceKey?.startsWith("legacy-") && current.admissionBatch === null)
    ) {
      return NextResponse.json(
        { success: false, message: "Admission batch is required for this timetable." },
        { status: 400 }
      );
    }
    if (!(await hodCanManageBranch(auth, parsed.data.branch))) {
      return NextResponse.json({ success: false, message: "Forbidden department scope." }, { status: 403 });
    }
    const departmentId = await findDepartmentId(parsed.data.branch);
    if (!departmentId) {
      return NextResponse.json({ success: false, message: "Department not found." }, { status: 400 });
    }

    const timetable = await prisma.timetable.update({
      where: { id },
      data: {
        department: { connect: { id: departmentId } },
        academicYear: parsed.data.academicYear,
        admissionBatch: parsed.data.admissionBatch,
        semester: parsed.data.semester,
        effectiveFrom: parsed.data.effectiveFrom,
        classCoordinator: parsed.data.classCoordinator,
        roomNo: parsed.data.roomNo,
        pdfUrl: parsed.data.pdfUrl,
        pdfName: parsed.data.pdfName,
        isVerified: parsed.data.isVerified,
        isPublished: false,
        periods: {
          deleteMany: {},
          create: parsed.data.periods,
        },
      },
      include: timetableInclude,
    });
    return NextResponse.json({ success: true, timetable });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    console.error("Webmaster timetables PUT error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update timetable." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await getManagerAuth();
    const id = new URL(request.url).searchParams.get("id");
    const body = await request.json().catch(() => null);
    const actions = ["publish", "unpublish", "archive", "restore"] as const;
    if (!id || !actions.includes(body?.action)) {
      return NextResponse.json(
        { success: false, message: "Timetable ID and a valid action are required." },
        { status: 400 }
      );
    }
    if (!(await canAccessTimetable(auth, id))) {
      return NextResponse.json({ success: false, message: "Forbidden department scope." }, { status: 403 });
    }

    const current = await prisma.timetable.findUnique({
      where: { id },
      include: { periods: { select: { id: true } } },
    });
    if (!current) {
      return NextResponse.json({ success: false, message: "Timetable not found." }, { status: 404 });
    }

    let data: Prisma.TimetableUpdateInput;
    if (body.action === "publish") {
      if (!canPublishTimetable(current)) {
        return NextResponse.json(
          { success: false, message: "Set a supported admission batch, add periods, attach a PDF, and verify it before publishing." },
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

    const timetable = await prisma.timetable.update({
      where: { id },
      data,
      include: timetableInclude,
    });
    return NextResponse.json({ success: true, timetable });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    console.error("Webmaster timetables PATCH error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update timetable state." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await getManagerAuth();
    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Timetable ID is required." }, { status: 400 });
    }
    if (!(await canAccessTimetable(auth, id))) {
      return NextResponse.json({ success: false, message: "Forbidden department scope." }, { status: 403 });
    }

    const current = await prisma.timetable.findUnique({
      where: { id },
      select: { isPublished: true },
    });
    if (!current) {
      return NextResponse.json({ success: false, message: "Timetable not found." }, { status: 404 });
    }
    if (current.isPublished) {
      return NextResponse.json(
        { success: false, message: "Unpublish or archive the timetable before deleting it." },
        { status: 400 }
      );
    }

    await prisma.timetable.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (isAuthorizationError(error)) return authorizationResponse(error);
    console.error("Webmaster timetables DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete timetable." },
      { status: 500 }
    );
  }
}

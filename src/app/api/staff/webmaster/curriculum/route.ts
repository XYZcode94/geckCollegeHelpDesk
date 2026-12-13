import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import prisma from "@/lib/prisma";
import { getAuthorizedStaff } from "@/lib/authorization";
import { getBearerToken, getJwtSecret } from "@/lib/auth";

export const dynamic = "force-dynamic";

const ALLOWED_ROLES = ["WEBMASTER", "ADMIN", "SUPER_ADMIN"];

async function checkWebmasterAccess() {
  try {
    const auth = await getAuthorizedStaff();
    if (auth && ALLOWED_ROLES.includes(String(auth.session.role).toUpperCase())) {
      return auth.session;
    }
  } catch {
    // Fall back to cookie checks
  }

  const cookieStore = await cookies();
  const bearerToken = await getBearerToken();
  const token =
    cookieStore.get("staff_session")?.value || cookieStore.get("admin_session")?.value || bearerToken;

  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    const role = String(payload.role || "").toUpperCase();
    if (ALLOWED_ROLES.includes(role)) return payload;
    return null;
  } catch {
    return null;
  }
}

// -------------------------------------------------------------
// GET: Fetch all semesters & courses for a specific department
// -------------------------------------------------------------
export async function GET(req: Request) {
  try {
    const session = await checkWebmasterAccess();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const departmentId = searchParams.get("departmentId");

    if (!departmentId) {
      return NextResponse.json(
        { success: false, message: "Department ID is required." },
        { status: 400 }
      );
    }

    const semesters = await prisma.curriculumSemester.findMany({
      where: { departmentId },
      include: {
        courses: {
          orderBy: [
            { order: "asc" },
            { code: "asc" },
          ],
        },
      },
      orderBy: [
        { semesterNumber: "asc" },
        { semester: "asc" },
      ],
    });

    return NextResponse.json({ success: true, semesters }, { status: 200 });
  } catch (error: unknown) {
    console.error("Curriculum GET Error:", error);
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Internal server error." },
      { status: 500 }
    );
  }
}

// -------------------------------------------------------------
// POST: Add a new Semester OR a new Course
// -------------------------------------------------------------
export async function POST(req: Request) {
  try {
    const session = await checkWebmasterAccess();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const { action } = body || {};

    // Action A: Create Semester
    if (action === "CREATE_SEMESTER") {
      const { departmentId, semester } = body;
      if (!departmentId || !semester?.trim()) {
        return NextResponse.json(
          { success: false, message: "Department ID and semester title are required." },
          { status: 400 }
        );
      }

      const cleanSemester = String(semester).trim();
      const existing = await prisma.curriculumSemester.findFirst({
        where: { departmentId, semester: cleanSemester },
      });

      if (existing) {
        return NextResponse.json(
          { success: false, message: `'${cleanSemester}' already exists for this department.` },
          { status: 409 }
        );
      }

      const createdSemester = await prisma.curriculumSemester.create({
        data: {
          departmentId,
          semester: cleanSemester,
        },
        include: { courses: true },
      });

      return NextResponse.json(
        { success: true, message: "Semester added successfully.", semester: createdSemester },
        { status: 201 }
      );
    }

    // Action B: Create Course under a Semester
    if (action === "CREATE_COURSE") {
      const { semesterId, code, title, credits, type } = body;
      if (!semesterId || !code?.trim() || !title?.trim() || credits === undefined) {
        return NextResponse.json(
          { success: false, message: "Semester ID, course code, title, and credits are required." },
          { status: 400 }
        );
      }

      const cleanCode = String(code).trim().toUpperCase();

      const existingCourse = await prisma.curriculumCourse.findFirst({
        where: { semesterId, code: cleanCode },
      });

      if (existingCourse) {
        return NextResponse.json(
          { success: false, message: `Course code '${cleanCode}' already exists in this semester.` },
          { status: 409 }
        );
      }

      const createdCourse = await prisma.curriculumCourse.create({
        data: {
          semesterId,
          code: cleanCode,
          title: String(title).trim(),
          credits: Math.max(1, Number(credits) || 1),
          type: type || "Theory",
          order: await prisma.curriculumCourse.count({ where: { semesterId } }) + 1,
        },
      });

      return NextResponse.json(
        { success: true, message: "Course added successfully.", course: createdCourse },
        { status: 201 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Invalid action type. Expected CREATE_SEMESTER or CREATE_COURSE." },
      { status: 400 }
    );
  } catch (error: unknown) {
    console.error("Curriculum POST Error:", error);
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Internal server error." },
      { status: 500 }
    );
  }
}

// -------------------------------------------------------------
// DELETE: Delete a Semester or Course
// -------------------------------------------------------------
export async function DELETE(req: Request) {
  try {
    const session = await checkWebmasterAccess();
    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const semesterId = searchParams.get("semesterId");
    const courseId = searchParams.get("courseId");

    if (courseId) {
      await prisma.curriculumCourse.delete({ where: { id: courseId } });
      return NextResponse.json(
        { success: true, message: "Course deleted successfully." },
        { status: 200 }
      );
    }

    if (semesterId) {
      await prisma.curriculumSemester.delete({ where: { id: semesterId } });
      return NextResponse.json(
        { success: true, message: "Semester and all associated courses deleted." },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { success: false, message: "Either semesterId or courseId must be provided." },
      { status: 400 }
    );
  } catch (error: unknown) {
    console.error("Curriculum DELETE Error:", error);
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Internal server error." },
      { status: 500 }
    );
  }
}
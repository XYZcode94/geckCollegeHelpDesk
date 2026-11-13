import { AcademicDocumentCategory } from "@prisma/client";
import { NextResponse } from "next/server";
import { getAuthorizedStaff } from "@/lib/authorization";
import { academicDocumentInputSchema } from "@/lib/academic-documents";
import prisma from "@/lib/prisma";

const ALLOWED_ROLES = ["WEBMASTER", "ADMIN", "SUPER_ADMIN"];

async function checkAuth() {
  const auth = await getAuthorizedStaff();
  return auth && ALLOWED_ROLES.includes(auth.session.role) ? auth : null;
}

function documentInclude() {
  return {
    department: { select: { code: true } },
    semesters: {
      select: { semester: true },
      orderBy: { semester: "asc" as const },
    },
  };
}

function toCreateData(input: ReturnType<typeof academicDocumentInputSchema.parse>) {
  return {
    department: { connect: { code: input.branch } },
    category: input.category,
    courseCode: input.courseCode,
    title: input.title,
    admissionBatch: input.admissionBatch,
    examYear: input.examYear ?? null,
    academicYear: input.academicYear,
    examType: input.examType,
    fileUrl: input.fileUrl ?? null,
    fileName: input.fileName,
    fileType: input.fileType,
    fileSizeBytes: input.fileSizeBytes ?? null,
    fileSizeDisplay: input.fileSizeDisplay,
    isVerified: input.isVerified,
    isPublished: input.isPublished,
    semesters: {
      create: input.semesters.map((semester) => ({ semester })),
    },
  };
}

function validationError(error: { issues: Array<{ message: string }> }) {
  return NextResponse.json(
    { success: false, message: error.issues[0]?.message || "Invalid academic document." },
    { status: 400 }
  );
}

export async function GET() {
  try {
    if (!(await checkAuth())) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const documents = await prisma.academicDocument.findMany({
      include: documentInclude(),
      orderBy: [{ isPublished: "asc" }, { category: "asc" }, { title: "asc" }],
    });

    return NextResponse.json({ success: true, documents });
  } catch (error) {
    console.error("Webmaster academic documents GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load academic documents." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!(await checkAuth())) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const body = await request.json().catch(() => null);
    const parsed = academicDocumentInputSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const document = await prisma.academicDocument.create({
      data: toCreateData(parsed.data),
      include: documentInclude(),
    });

    return NextResponse.json({ success: true, document }, { status: 201 });
  } catch (error) {
    console.error("Webmaster academic documents POST error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to create academic document." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    if (!(await checkAuth())) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Document ID is required." }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    const parsed = academicDocumentInputSchema.safeParse(body);
    if (!parsed.success) return validationError(parsed.error);

    const input = parsed.data;
    const document = await prisma.academicDocument.update({
      where: { id },
      data: {
        department: { connect: { code: input.branch } },
        category: input.category,
        courseCode: input.courseCode,
        title: input.title,
        admissionBatch: input.admissionBatch,
        examYear: input.examYear ?? null,
        academicYear: input.academicYear,
        examType: input.examType,
        fileUrl: input.fileUrl ?? null,
        fileName: input.fileName,
        fileType: input.fileType,
        fileSizeBytes: input.fileSizeBytes ?? null,
        fileSizeDisplay: input.fileSizeDisplay,
        isVerified: input.isVerified,
        isPublished: input.isPublished,
        semesters: {
          deleteMany: {},
          create: input.semesters.map((semester) => ({ semester })),
        },
      },
      include: documentInclude(),
    });

    return NextResponse.json({ success: true, document });
  } catch (error) {
    console.error("Webmaster academic documents PUT error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update academic document." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    if (!(await checkAuth())) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const id = new URL(request.url).searchParams.get("id");
    const body = await request.json().catch(() => null);
    if (!id || typeof body?.isPublished !== "boolean") {
      return NextResponse.json(
        { success: false, message: "Document ID and publication state are required." },
        { status: 400 }
      );
    }

    const current = await prisma.academicDocument.findUnique({
      where: { id },
      select: {
        category: true,
        admissionBatch: true,
        examYear: true,
        academicYear: true,
        fileUrl: true,
        isVerified: true,
      },
    });
    if (!current) {
      return NextResponse.json({ success: false, message: "Document not found." }, { status: 404 });
    }

    if (body.isPublished) {
      const hasCategoryYear = {
        [AcademicDocumentCategory.SYLLABUS]: Boolean(current.admissionBatch),
        [AcademicDocumentCategory.PYQ]: Boolean(current.examYear),
        [AcademicDocumentCategory.MIDSEM]: Boolean(current.academicYear),
      }[current.category];
      if (!hasCategoryYear || !current.fileUrl || !current.isVerified) {
        return NextResponse.json(
          { success: false, message: "Add the category year and verify the document link before publishing." },
          { status: 400 }
        );
      }
    }

    const document = await prisma.academicDocument.update({
      where: { id },
      data: { isPublished: body.isPublished },
      include: documentInclude(),
    });

    return NextResponse.json({ success: true, document });
  } catch (error) {
    console.error("Webmaster academic documents PATCH error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update publication state." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    if (!(await checkAuth())) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
    }

    const id = new URL(request.url).searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, message: "Document ID is required." }, { status: 400 });
    }

    await prisma.academicDocument.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Webmaster academic documents DELETE error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to delete academic document." },
      { status: 500 }
    );
  }
}

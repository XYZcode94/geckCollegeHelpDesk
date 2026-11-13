import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const documents = await prisma.academicDocument.findMany({
      where: { isPublished: true },
      include: {
        department: { select: { code: true } },
        semesters: {
          select: { semester: true },
          orderBy: { semester: "asc" },
        },
      },
      orderBy: [{ category: "asc" }, { title: "asc" }],
    });

    return NextResponse.json({
      success: true,
      documents: documents.map((document) => ({
        id: document.id,
        courseCode: document.courseCode,
        title: document.title,
        branch: document.department.code,
        semesters: document.semesters.map(({ semester }) => semester),
        category: document.category,
        admissionBatch: document.admissionBatch,
        examYear: document.examYear,
        academicYear: document.academicYear,
        examType: document.examType,
        fileUrl: document.fileUrl,
        fileName: document.fileName,
        fileType: document.fileType,
        fileSizeBytes: document.fileSizeBytes,
        fileSizeDisplay: document.fileSizeDisplay,
        isVerified: document.isVerified,
      })),
    });
  } catch (error) {
    console.error("Academic documents GET error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch academic documents." },
      { status: 500 }
    );
  }
}

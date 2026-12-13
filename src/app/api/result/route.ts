import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { beuExamDirectory } from "@/data/beuResults";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rollNumber = searchParams.get("rollNumber")?.trim();
    const semester = searchParams.get("semester")?.trim();

    // If searching by specific student credentials
    if (rollNumber) {
      const studentResult = await prisma.student.findFirst({
        where: {
          OR: [
            { rollNo: { equals: rollNumber, mode: "insensitive" } },
            { regNo: { equals: rollNumber, mode: "insensitive" } },
          ],
          ...(semester ? { currentSemester: Number(semester) || undefined } : {}),
        },
        select: {
          id: true,
          fullName: true,
          rollNo: true,
          regNo: true,
          branch: true,
          currentSemester: true,
        },
      });

      if (!studentResult) {
        return NextResponse.json(
          { success: false, message: "No examination record found for the provided roll number." },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, data: studentResult });
    }

    // Default: Return published BEU examination directory & notifications
    let exams: Array<{
      id: string;
      title: string;
      semesterNumber: number;
      sessionYear: string;
      batch: string;
      examHeld: string;
      publishedDate: string;
      examId: string;
      isLatest: boolean;
    }> = [];

    try {
      const dbExams = await prisma.bEUExam.findMany({
        orderBy: [{ isLatest: "desc" }, { createdAt: "desc" }],
      });
      if (dbExams && dbExams.length > 0) {
        exams = dbExams.map((item) => ({
          id: String(item.id),
          title: item.title,
          semesterNumber: item.semesterNumber,
          sessionYear: item.sessionYear,
          batch: item.batch,
          examHeld: item.examHeld,
          publishedDate: item.publishedDate,
          examId: item.examId,
          isLatest: Boolean(item.isLatest),
        }));
      }
    } catch (err) {
      console.warn("BEUExam query fallback triggered:", err);
    }

    if (exams.length === 0) {
      exams = beuExamDirectory.map((item) => ({
        ...item,
        isLatest: Boolean(item.isLatest),
      }));
    }

    return NextResponse.json({
      success: true,
      message: "Result service operational",
      data: [],
      exams,
    });
  } catch (error: unknown) {
    console.error("Result API Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch examination results." },
      { status: 500 }
    );
  }
}
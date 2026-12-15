import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rollNumber = searchParams.get("rollNumber")?.trim();
    const semester = searchParams.get("semester")?.trim();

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

    const dbExams = await prisma.bEUExam.findMany({
      orderBy: [{ isLatest: "desc" }, { createdAt: "desc" }],
    });

    const exams = dbExams.map((item) => ({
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

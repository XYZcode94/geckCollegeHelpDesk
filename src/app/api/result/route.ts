import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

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

    // Default: Return general published results/notifications
    return NextResponse.json({
      success: true,
      message: "Result service operational",
      data: [],
    });
  } catch (error: unknown) {
    console.error("Result API Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch examination results." },
      { status: 500 }
    );
  }
}
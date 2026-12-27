import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getStudentSession } from "@/lib/auth";
import { resolveGrievanceRecipient } from "@/lib/routingEngine";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const session = await getStudentSession(req);

    if (!session || !session.studentId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const category = (searchParams.get("category") || "FACILITY").trim().toUpperCase();
    const subcategory = searchParams.get("subcategory")?.trim() || undefined;
    const clubName = searchParams.get("clubName")?.trim() || undefined;

    const student = await prisma.student.findUnique({
      where: { id: session.studentId },
      select: {
        id: true,
        fullName: true,
        rollNo: true,
        email: true,
        department: true,
        gender: true,
        residenceType: true,
        hostelName: true,
      },
    });

    if (!student) {
      return NextResponse.json(
        { success: false, message: "Student record not found." },
        { status: 404 }
      );
    }

    // Use the exact same live database routing engine that POST /api/student/grievances uses.
    // Zero hardcoded/fake staff names or @college.edu.in emails.
    const result = await resolveGrievanceRecipient(student, {
      category,
      subcategory,
      clubName,
    });

    return NextResponse.json({
      success: true,
      routing: {
        routingTag: result.routingTag,
        assignedStaffName: result.assignedStaff.fullName,
        designation: result.assignedStaff.designation,
        department: result.assignedStaff.department,
        officialEmail: result.assignedStaff.email,
      },
    });
  } catch (error) {
    console.error("Resolve routing error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Unable to resolve the assigned authority right now.",
      },
      { status: 500 }
    );
  }
}

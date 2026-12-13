import { NextResponse } from "next/server";
import { getStudentSession } from "@/lib/auth";
import {
  getStudentCorrectionState,
  ProgressionServiceError,
  submitStudentCorrection,
} from "@/lib/academicProgression";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const session = await getStudentSession(request);
    if (!session || !session.studentId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in as a student." },
        { status: 401 }
      );
    }

    const data = await getStudentCorrectionState(session.studentId);
    return NextResponse.json({ success: true, ...data }, { status: 200 });
  } catch (error) {
    if (error instanceof ProgressionServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    console.error("Student Semester Correction GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load semester correction status." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getStudentSession(request);
    if (!session || !session.studentId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please sign in as a student." },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const created = await submitStudentCorrection(session.studentId, body);
    return NextResponse.json(
      {
        success: true,
        message: "Semester correction report submitted for Webmaster review.",
        request: created,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof ProgressionServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    console.error("Student Semester Correction POST Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to submit correction report." },
      { status: 500 }
    );
  }
}

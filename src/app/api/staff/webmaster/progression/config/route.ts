import { NextResponse } from "next/server";
import {
  ProgressionServiceError,
  resolveProgressionAdminActor,
  saveAcademicProgressionPolicy,
} from "@/lib/academicProgression";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  try {
    const auth = await resolveProgressionAdminActor(request);
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const body = await request.json().catch(() => null);
    const config = await saveAcademicProgressionPolicy(body, auth.actor);
    return NextResponse.json(
      {
        success: true,
        message: "Academic session and batch progression rules saved.",
        config,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof ProgressionServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    console.error("Progression Config PUT Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to save progression configuration." },
      { status: 500 }
    );
  }
}

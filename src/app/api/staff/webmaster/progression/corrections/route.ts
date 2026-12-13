import { NextResponse } from "next/server";
import {
  lookupStudentsForProgression,
  ProgressionServiceError,
  resolveProgressionAdminActor,
  reviewOrUpdateCorrection,
} from "@/lib/academicProgression";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await resolveProgressionAdminActor(request);
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query") || "";
    const students = await lookupStudentsForProgression(query);
    return NextResponse.json({ success: true, students }, { status: 200 });
  } catch (error) {
    console.error("Progression Student Lookup Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to search students." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const auth = await resolveProgressionAdminActor(request);
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const body = await request.json().catch(() => null);
    const result = await reviewOrUpdateCorrection(body, auth.actor);
    return NextResponse.json({ success: true, ...result }, { status: 200 });
  } catch (error) {
    if (error instanceof ProgressionServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    console.error("Correction Review PATCH Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to update semester correction." },
      { status: 500 }
    );
  }
}

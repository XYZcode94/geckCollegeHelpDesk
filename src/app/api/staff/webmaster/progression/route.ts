import { NextResponse } from "next/server";
import {
  getProgressionOverview,
  lookupStudentsForProgression,
  ProgressionServiceError,
  resolveProgressionAdminActor,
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
    const studentQuery = searchParams.get("studentQuery");

    if (studentQuery !== null) {
      const students = await lookupStudentsForProgression(studentQuery);
      return NextResponse.json({ success: true, students }, { status: 200 });
    }

    const overview = await getProgressionOverview();
    return NextResponse.json({ success: true, ...overview }, { status: 200 });
  } catch (error) {
    if (error instanceof ProgressionServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    console.error("Webmaster Progression Overview Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load academic progression workspace." },
      { status: 500 }
    );
  }
}

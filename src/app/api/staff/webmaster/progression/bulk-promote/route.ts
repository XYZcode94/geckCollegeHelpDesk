import { NextResponse } from "next/server";
import {
  previewOrExecuteBulkPromotion,
  ProgressionServiceError,
  resolveProgressionAdminActor,
} from "@/lib/academicProgression";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const auth = await resolveProgressionAdminActor(request);
    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status }
      );
    }

    const body = await request.json().catch(() => null);
    const result = await previewOrExecuteBulkPromotion(body, auth.actor);
    return NextResponse.json({ success: true, ...result }, { status: 200 });
  } catch (error) {
    if (error instanceof ProgressionServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    console.error("Bulk Promote POST Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to process bulk semester promotion." },
      { status: 500 }
    );
  }
}

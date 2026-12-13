import { NextResponse } from "next/server";
import { getAcademicProgressionPolicy } from "@/lib/academicProgression";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const policy = await getAcademicProgressionPolicy();
    return NextResponse.json(
      {
        success: true,
        config: policy,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Public Progression Config GET Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load academic progression configuration." },
      { status: 500 }
    );
  }
}

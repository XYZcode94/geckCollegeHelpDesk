import { NextResponse } from "next/server";
import { getSportsSocietyContent } from "@/lib/sports-society-db";
import { databaseErrorResponse } from "@/lib/database-error-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const content = await getSportsSocietyContent();
    return NextResponse.json({
      success: true,
      content,
    });
  } catch (error) {
    console.error("Public Sports Society GET Error:", error);
    return databaseErrorResponse(error, "sports society");
  }
}

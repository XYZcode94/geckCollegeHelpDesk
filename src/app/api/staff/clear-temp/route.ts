import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST() {
  const response = NextResponse.json({ success: true });
  
  // Wipe both provisional token and session cookies
  response.cookies.delete("staff_temp_token");
  response.cookies.set("staff_temp_token", "", {
    path: "/",
    expires: new Date(0),
    maxAge: 0,
  });

  return response;
}
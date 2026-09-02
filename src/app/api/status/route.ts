import { NextResponse } from "next/server";

export async function GET() {
  try {
    const statusData = {
      success: true,
      data: {
        academicStatus: "Normal Operations",
        campusAlert: "No critical alerts",
        library: "Open (8:00 AM - 8:00 PM)",
        hostelMess: "Operational",
        weatherNotice: "Clear campus access",
        lastUpdated: new Date().toISOString(),
      },
    };

    return NextResponse.json(statusData, { status: 200 });
  } catch (error) {
    console.error("Campus Status API Error:", error);
    return NextResponse.json(
      { success: false, message: "Unable to retrieve campus status." },
      { status: 500 }
    );
  }
}
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

const DEFAULT_FACILITIES = [
  {
    id: "medical",
    facilityName: "Campus Health Center",
    currentDetail: "Medical Officer on duty • Emergency Ambulance on standby",
    status: "Available",
    route: "/resources/health",
    order: 1,
  },
  {
    id: "library",
    facilityName: "Central Library & Digital Reading Hall",
    currentDetail: "Open till 8:00 PM • Digital e-Resource Access Active",
    status: "Open",
    route: "/resources/library",
    order: 2,
  },
  {
    id: "mess",
    facilityName: "Hostel Dining & Mess Operations",
    currentDetail: "Dinner serving window: 7:30 PM - 9:30 PM",
    status: "Active",
    route: "/campus/mess",
    order: 3,
  },
  {
    id: "security",
    facilityName: "Campus Security & Main Gate Control",
    currentDetail: "24x7 Security Desk Active • Helpline: 112 / Security Ext.",
    status: "Active",
    route: "/contact",
    order: 4,
  },
];

export async function GET() {
  try {
    // Attempt to query PostgreSQL with a fast timeout
    let items = await prisma.campusFacilityStatus.findMany({
      orderBy: { order: "asc" },
    }).catch(() => []);

    // If table exists but is empty, try seeding defaults
    if (items.length === 0) {
      try {
        await prisma.$transaction(
          DEFAULT_FACILITIES.map((f) =>
            prisma.campusFacilityStatus.upsert({
              where: { id: f.id },
              update: {},
              create: f,
            })
          )
        );
        items = await prisma.campusFacilityStatus.findMany({
          orderBy: { order: "asc" },
        });
      } catch {
        // If DB is unreachable/sleeping, use in-memory defaults
        items = DEFAULT_FACILITIES as any;
      }
    }

    const payload = items.map((i) => ({
      id: i.id,
      facilityId: i.id,
      facility: i.facilityName,
      facilityName: i.facilityName,
      currentDetail: i.currentDetail,
      status: i.status,
      route: i.route,
    }));

    return NextResponse.json(
      {
        success: true,
        // Array required by CampusStatusStrip.tsx
        data: payload,
        // Legacy compatibility block in case other widgets expect object properties
        overview: {
          academicStatus: "Normal Operations",
          campusAlert: "No critical alerts",
          library: payload.find((f) => f.id === "library")?.currentDetail || "Open",
          hostelMess: payload.find((f) => f.id === "mess")?.status || "Operational",
          lastUpdated: new Date().toISOString(),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Campus Status API Fallback Triggered:", error);

    // CRITICAL: Always return HTTP 200 with default array to prevent public UI crashes
    return NextResponse.json(
      {
        success: true,
        data: DEFAULT_FACILITIES.map((f) => ({
          id: f.id,
          facilityId: f.id,
          facility: f.facilityName,
          facilityName: f.facilityName,
          currentDetail: f.currentDetail,
          status: f.status,
          route: f.route,
        })),
        fallback: true,
      },
      { status: 200 }
    );
  }
}
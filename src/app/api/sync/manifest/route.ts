import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getRedisClient } from "@/lib/redis";
import { buildDatasetVersionEntry, type SyncDatasetMap } from "@/lib/syncManifest";

export const dynamic = "force-dynamic";

const MANIFEST_CACHE_KEY = "cache:sync:manifest:v1";
const MANIFEST_CACHE_TTL_SEC = 60;

async function safeAgg<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch {
    return null;
  }
}

/**
 * Lightweight sync manifest (~1.5 KB) so mobile clients can detect exactly which
 * public datasets changed on PostgreSQL and re-download only stale sections.
 */
export async function GET() {
  const redis = getRedisClient();
  if (redis) {
    try {
      const cached = await redis.get<{
        success: true;
        generatedAt: string;
        datasets: SyncDatasetMap;
      }>(MANIFEST_CACHE_KEY);
      if (cached && cached.success && cached.datasets) {
        return NextResponse.json(cached, {
          status: 200,
          headers: {
            "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
            "X-Cache": "HIT",
          },
        });
      }
    } catch {
      // Fall through to PostgreSQL
    }
  }

  const [
    noticeAgg,
    deptAgg,
    facultyAgg,
    staffFacultyCount,
    hostelAgg,
    hostelDetailAgg,
    messAgg,
    calAgg,
    ttAgg,
    docAgg,
    resAgg,
    featAgg,
    clubAgg,
    arCfg,
    arMemberAgg,
    sportsPage,
    galAgg,
    examAgg,
    contactCfg,
    statusAgg,
  ] = await Promise.all([
    safeAgg(() => prisma.notice.aggregate({ _count: true, _max: { date: true } })),
    safeAgg(() => prisma.department.aggregate({ _count: true, _max: { updatedAt: true } })),
    safeAgg(() => prisma.facultyMember.aggregate({ _count: true, _max: { updatedAt: true } })),
    safeAgg(() =>
      prisma.staff.aggregate({
        where: { role: { in: ["FACULTY", "HOD"] }, status: "ACTIVE" },
        _count: true,
        _max: { updatedAt: true },
      })
    ),
    safeAgg(() => prisma.hostel.aggregate({ _count: true, _max: { updatedAt: true } })),
    safeAgg(() =>
      prisma.hostelFacilityDetail.aggregate({ _count: true, _max: { updatedAt: true } })
    ),
    safeAgg(() => prisma.messMenu.aggregate({ _count: true, _max: { updatedAt: true } })),
    safeAgg(() =>
      prisma.academicCalendar.aggregate({
        where: { isPublished: true, isVerified: true, archivedAt: null },
        _count: true,
        _max: { updatedAt: true },
      })
    ),
    safeAgg(() =>
      prisma.timetable.aggregate({
        where: { isPublished: true, isVerified: true, archivedAt: null },
        _count: true,
        _max: { updatedAt: true },
      })
    ),
    safeAgg(() =>
      prisma.academicDocument.aggregate({
        where: { isPublished: true },
        _count: true,
        _max: { updatedAt: true },
      })
    ),
    safeAgg(() =>
      prisma.campusResource.aggregate({
        where: { isActive: true },
        _count: true,
        _max: { updatedAt: true },
      })
    ),
    safeAgg(() => prisma.campusFeature.aggregate({ _count: true, _max: { updatedAt: true } })),
    safeAgg(() =>
      prisma.campusClub.aggregate({
        where: { isActive: true },
        _count: true,
        _max: { updatedAt: true },
      })
    ),
    safeAgg(() =>
      prisma.antiRaggingConfig.findUnique({
        where: { id: "default" },
        select: { updatedAt: true },
      })
    ),
    safeAgg(() => prisma.antiRaggingMember.aggregate({ _count: true, _max: { updatedAt: true } })),
    safeAgg(() =>
      prisma.sportsSocietyPage.findUnique({
        where: { id: "default" },
        select: { updatedAt: true },
      })
    ),
    safeAgg(() =>
      prisma.galleryAlbum.aggregate({
        where: { isPublished: true, archivedAt: null },
        _count: true,
        _max: { updatedAt: true },
      })
    ),
    safeAgg(() => prisma.bEUExam.aggregate({ _count: true, _max: { createdAt: true } })),
    safeAgg(() =>
      prisma.contactPageConfig.findUnique({
        where: { id: "default" },
        select: { updatedAt: true },
      })
    ),
    safeAgg(() => prisma.campusFacilityStatus.aggregate({ _count: true })),
  ]);

  const datasets: SyncDatasetMap = {
    notices: buildDatasetVersionEntry(noticeAgg?._count ?? 0, noticeAgg?._max?.date),
    departments: buildDatasetVersionEntry(deptAgg?._count ?? 0, deptAgg?._max?.updatedAt),
    faculty: buildDatasetVersionEntry(
      staffFacultyCount?._count ?? 0,
      staffFacultyCount?._max?.updatedAt,
      facultyAgg?._max?.updatedAt
    ),
    hostels: buildDatasetVersionEntry(
      hostelAgg?._count ?? 0,
      hostelAgg?._max?.updatedAt,
      hostelDetailAgg?._max?.updatedAt
    ),
    mess: buildDatasetVersionEntry(messAgg?._count ?? 0, messAgg?._max?.updatedAt),
    calendar: buildDatasetVersionEntry(calAgg?._count ?? 0, calAgg?._max?.updatedAt),
    timetables: buildDatasetVersionEntry(ttAgg?._count ?? 0, ttAgg?._max?.updatedAt),
    documents: buildDatasetVersionEntry(docAgg?._count ?? 0, docAgg?._max?.updatedAt),
    resources: buildDatasetVersionEntry(resAgg?._count ?? 0, resAgg?._max?.updatedAt),
    features: buildDatasetVersionEntry(
      (featAgg?._count ?? 0) + (clubAgg?._count ?? 0),
      featAgg?._max?.updatedAt,
      clubAgg?._max?.updatedAt
    ),
    antiRagging: buildDatasetVersionEntry(
      arMemberAgg?._count ?? 0,
      arCfg?.updatedAt,
      arMemberAgg?._max?.updatedAt
    ),
    sports: buildDatasetVersionEntry(sportsPage ? 1 : 0, sportsPage?.updatedAt),
    gallery: buildDatasetVersionEntry(galAgg?._count ?? 0, galAgg?._max?.updatedAt),
    results: buildDatasetVersionEntry(examAgg?._count ?? 0, examAgg?._max?.createdAt),
    contact: buildDatasetVersionEntry(contactCfg ? 1 : 0, contactCfg?.updatedAt),
    status: buildDatasetVersionEntry(statusAgg?._count ?? 0),
  };

  const payload = {
    success: true as const,
    generatedAt: new Date().toISOString(),
    datasets,
  };

  if (redis) {
    try {
      await redis.set(MANIFEST_CACHE_KEY, payload, { ex: MANIFEST_CACHE_TTL_SEC });
    } catch {
      // Non-fatal: still return fresh manifest from PostgreSQL
    }
  }

  return NextResponse.json(payload, {
    status: 200,
    headers: {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
      "X-Cache": "MISS",
    },
  });
}

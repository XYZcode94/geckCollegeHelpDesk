import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DEPARTMENTS, Department as StaticDepartment } from "@/data/departments";
import prisma from "@/lib/prisma";
import { createPageMetadata, normalizeRouteSlug } from "@/lib/seo";
import { resolveFacultyPhoto } from "@/lib/facultyPhotoResolver";
import { FacultyGridAvatar } from "@/components/faculty/FacultyGridAvatar";
import {
  SemesterCurriculum,
  type CurriculumSemesterItem,
} from "@/components/departments/SemesterCurriculum";
import {
  Building2,
  Users,
  BookOpen,
  FlaskConical,
  Mail,
  ArrowLeft,
  CheckCircle2,
  Phone,
  Sparkles,
  Award,
  Layers
} from "lucide-react";
import type { Metadata } from "next";

interface Props {
  params: Promise<{ id: string }>;
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const normalizedId = id.toLowerCase().trim();

  try {
    const department = await prisma.department.findFirst({
      where: {
        OR: [
          { id: normalizedId },
          { code: { equals: normalizedId, mode: "insensitive" } },
          { slug: { equals: normalizedId, mode: "insensitive" } },
        ],
      },
      select: { name: true, code: true, slug: true, overview: true, description: true },
    });

    if (department) {
      const canonicalSlug =
        normalizeRouteSlug(department.slug || "") ||
        normalizeRouteSlug(department.code) ||
        normalizedId;
      return createPageMetadata({
        path: `/departments/${canonicalSlug}`,
        title: `${department.name} Department`,
        description:
          department.overview ||
          department.description ||
          `Department information, academic resources, and programme details for ${department.name} at GEC Kishanganj.`,
      });
    }
  } catch (error) {
    console.warn("Department metadata lookup failed; using static department data:", error);
  }

  const department =
    DEPARTMENTS[normalizedId] ||
    Object.values(DEPARTMENTS).find(
      (item) =>
        item.code.toLowerCase() === normalizedId ||
        item.slug.toLowerCase() === normalizedId
    );

  if (!department) {
    return {
      title: "Department Not Found",
      robots: { index: false, follow: false },
    };
  }

  return createPageMetadata({
    path: `/departments/${normalizeRouteSlug(department.slug) || department.id}`,
    title: `${department.name} Department`,
    description: department.overview,
  });
}

interface JsonFacultyItem {
  id?: string;
  name?: string;
  fullName?: string;
  role?: string;
  designation?: string;
  qualification?: string;
  specialization?: string;
  email?: string;
  phone?: string;
  image?: string;
  avatarUrl?: string;
}

interface FacultyCardItem {
  id: string | null;
  name: string;
  role: string;
  qualification: string;
  specialization: string;
  email: string;
  avatarUrl: string | null;
}

export async function generateStaticParams() {
  const staticIds = Object.keys(DEPARTMENTS).map((id) => ({ id }));
  try {
    const dbDepts = await prisma.department.findMany({
      select: { id: true, code: true, slug: true },
    });
    const combined = new Set([
      ...staticIds.map((s) => s.id),
      ...dbDepts.map((d) => d.code.toLowerCase()),
      ...dbDepts.map((d) => d.id),
      ...dbDepts
        .map((d) => d.slug?.toLowerCase())
        .filter((slug): slug is string => Boolean(slug)),
    ]);
    return Array.from(combined).map((id) => ({ id }));
  } catch {
    return staticIds;
  }
}

export default async function DepartmentDetailPage({ params }: Props) {
  const { id } = await params;
  const normalizedId = id.toLowerCase().trim();

  // 1. Fetch live department record from Database
  const dbDept = await prisma.department.findFirst({
    where: {
      OR: [
        { id: normalizedId },
        { code: { equals: normalizedId, mode: "insensitive" } },
        { slug: { equals: normalizedId, mode: "insensitive" } },
      ],
    },
    include: {
      hod: {
        select: {
          id: true,
          fullName: true,
          email: true,
          phone: true,
          designation: true,
          avatarUrl: true,
        },
      },
      facultyDirectory: {
        include: {
          staff: {
            select: {
              id: true,
              employeeId: true,
              avatarUrl: true,
              phone: true,
              status: true,
            },
          },
        },
        orderBy: { fullName: "asc" },
      },
      staffMembers: {
        where: {
          role: { in: ["FACULTY", "HOD"] },
          status: "ACTIVE",
        },
        select: {
          id: true,
          employeeId: true,
          fullName: true,
          designation: true,
          email: true,
          phone: true,
          avatarUrl: true,
        },
        orderBy: { fullName: "asc" },
      },
      publicProfile: true,
      curricula: {
        orderBy: [
          { semesterNumber: "asc" },
          { semester: "asc" },
        ],
        include: {
          courses: {
            orderBy: [
              { order: "asc" },
              { code: "asc" },
            ],
          },
        },
      },
    },
  }).catch((error) => {
    console.error("Database department fetch failed, falling back to static:", error);
    return null;
  });

  // 2. Resolve Static Fallback if database record is missing
  const staticDept: StaticDepartment | undefined =
    DEPARTMENTS[normalizedId] ||
    Object.values(DEPARTMENTS).find(
      (d) => d.code.toLowerCase() === normalizedId || d.slug?.toLowerCase() === normalizedId
    );

  if (!dbDept && !staticDept) {
    notFound();
  }

  // 3. Normalize Department Core Data
  const code = dbDept?.code || staticDept?.code || normalizedId.toUpperCase();
  const name = dbDept?.name || staticDept?.name || "Engineering Department";
  const establishedYear = dbDept?.establishedYear ?? staticDept?.establishedYear ?? 2019;
  const intakeCapacity = dbDept?.intakeCapacity ?? staticDept?.intakeCapacity ?? 0;

  const tagline =
    dbDept?.tagline ||
    staticDept?.tagline ||
    "Advancing excellence in engineering education, outcome-based curricula, and technical innovation.";

  const overview =
    dbDept?.overview ||
    dbDept?.description ||
    dbDept?.publicProfile?.labOverview ||
    staticDept?.overview ||
    "Program overview and departmental structure to be updated soon.";

  // HOD Information resolution
  const hodName =
    dbDept?.publicProfile?.hodName ||
    dbDept?.hod?.fullName ||
    staticDept?.hodName ||
    "Not listed";

  const hodEmail =
    dbDept?.publicProfile?.hodEmail ||
    dbDept?.hod?.email ||
    null;

  const hodPhone =
    dbDept?.publicProfile?.hodPhone ||
    dbDept?.hod?.phone ||
    null;

  const hodMessage = dbDept?.publicProfile?.hodMessage || null;

  // Facilities & Laboratory parsing
  let labList: string[] = [];
  if (Array.isArray(dbDept?.labs) && dbDept.labs.length > 0) {
    labList = dbDept.labs as string[];
  } else if (dbDept?.publicProfile?.facilities) {
    labList = dbDept.publicProfile.facilities
      .split("\n")
      .map((l: string) => l.trim())
      .filter((l: string) => l.length > 0);
  } else if (staticDept?.labs && staticDept.labs.length > 0) {
    labList = staticDept.labs;
  }

  // Highlights
  const placementStats = dbDept?.publicProfile?.placementStats || null;
  const achievements = dbDept?.publicProfile?.achievements || null;
  const clubActivities = dbDept?.publicProfile?.clubActivities || null;

  // 4. Load all registered Staff to check for personal profile photos (e.g., Prof. Lalan Kumar Ram)
  const registeredStaffList = await prisma.staff.findMany({
    where: { status: "ACTIVE" },
    select: {
      id: true,
      employeeId: true,
      email: true,
      avatarUrl: true,
    },
  });

  const staffByEmail = new Map<string, { id: string; employeeId: string; avatarUrl: string | null }>();
  for (const s of registeredStaffList) {
    if (s.email) {
      staffByEmail.set(s.email.toLowerCase().trim(), {
        id: s.id,
        employeeId: s.employeeId,
        avatarUrl: s.avatarUrl,
      });
    }
  }

  // 5. Faculty Directory Resolution (DB FacultyMember -> Live Staff -> Department JSON -> Static)
  const facultyList: FacultyCardItem[] = [];
  const seenFacultyKeys = new Set<string>();
  const registerCard = (card: FacultyCardItem) => {
    const emailKey = card.email?.toLowerCase().trim();
    const nameKey = card.name.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (emailKey && seenFacultyKeys.has(`e:${emailKey}`)) return;
    if (nameKey && seenFacultyKeys.has(`n:${nameKey}`)) return;
    if (emailKey) seenFacultyKeys.add(`e:${emailKey}`);
    if (nameKey) seenFacultyKeys.add(`n:${nameKey}`);
    facultyList.push(card);
  };

  for (const f of dbDept?.facultyDirectory || []) {
    if (f.staff && f.staff.status !== "ACTIVE") continue;
    const { effectivePhotoUrl } = resolveFacultyPhoto({
      personalPhotoUrl: f.staff?.avatarUrl || null,
      defaultPhotoUrl: f.defaultPhotoUrl || null,
      stableId: f.facultyCode,
      email: f.email,
      fullName: f.fullName,
    });
    registerCard({
      id: f.staff?.employeeId || f.facultyCode || f.id,
      name: f.fullName,
      role: f.designation,
      qualification: f.qualification || "",
      specialization: f.specialization || "",
      email: f.email,
      avatarUrl: effectivePhotoUrl,
    });
  }

  for (const s of dbDept?.staffMembers || []) {
    const { effectivePhotoUrl } = resolveFacultyPhoto({
      personalPhotoUrl: s.avatarUrl || null,
      defaultPhotoUrl: null,
      stableId: s.employeeId,
      email: s.email,
      fullName: s.fullName,
    });
    registerCard({
      id: s.employeeId,
      name: s.fullName,
      role: s.designation,
      qualification: "",
      specialization: "",
      email: s.email,
      avatarUrl: effectivePhotoUrl,
    });
  }

  const rawFacultyData = dbDept?.publicProfile?.facultyMembers;
  const facultySource: JsonFacultyItem[] =
    Array.isArray(rawFacultyData) && rawFacultyData.length > 0
      ? (rawFacultyData as unknown as JsonFacultyItem[])
      : staticDept?.faculty || [];

  for (let idx = 0; idx < facultySource.length; idx += 1) {
    const f = facultySource[idx];
    const cleanEmail = (f.email || "").toLowerCase().trim();
    const registeredUser = staffByEmail.get(cleanEmail);
    const facultyName = f.name || f.fullName || "Faculty Member";

    const stableId =
      registeredUser?.employeeId ||
      f.id ||
      (f.email ? f.email.split("@")[0] : `FAC-${code}-${idx + 1}`);

    const { effectivePhotoUrl } = resolveFacultyPhoto({
      personalPhotoUrl: registeredUser?.avatarUrl || null,
      defaultPhotoUrl: f.image || f.avatarUrl || null,
      stableId,
      email: cleanEmail,
      fullName: facultyName,
    });

    registerCard({
      id: stableId,
      name: facultyName,
      role: f.role || f.designation || "Faculty member",
      qualification: f.qualification || "",
      specialization: f.specialization || "",
      email: f.email || "",
      avatarUrl: effectivePhotoUrl,
    });
  }

  // 6. Curriculum Schemes
  let curriculumList: CurriculumSemesterItem[] = [];
  if (dbDept?.curricula && dbDept.curricula.length > 0) {
    curriculumList = dbDept.curricula.map((sem) => ({
      semester: sem.semester,
      semesterNumber: sem.semesterNumber,
      specialization: sem.specialization,
      courses: sem.courses.map((c) => ({
        code: c.code,
        title: c.title,
        credits: c.credits,
        type: c.type,
        lectureHours: c.lectureHours,
        lectureHoursDisplay: c.lectureHoursDisplay,
        tutorialHours: c.tutorialHours,
        practicalHours: c.practicalHours,
        duration: c.duration,
      })),
    }));
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* ── 1. Unified Institutional Header ── */}
      <header className="border-b border-border bg-linear-to-b from-muted/40 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="page-breadcrumb mb-5">
            <ol className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <li>
                <Link
                  href="/departments"
                  className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-full border border-[#d8c89e] bg-[#fffdf7] px-3.5 font-bold text-[#18263b] shadow-[0_4px_12px_rgba(9,22,42,.06)] transition hover:border-[#c99023] hover:bg-[#f8efd7]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All Departments</span>
                </Link>
              </li>
              <li>•</li>
              <li className="rounded-full bg-[#eee8da] px-3 py-1.5 font-bold text-[#526176]">{code}</li>
            </ol>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center rounded-md bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-bold text-primary uppercase font-mono">
                  {code}
                </span>
                <span className="text-xs text-muted-foreground">
                  Est. {establishedYear}
                  {intakeCapacity > 0
                    ? ` • Intake: ${intakeCapacity} seats/year`
                    : " • Academic support department"}
                </span>
                {intakeCapacity > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-3 w-3" /> AICTE-approved • BEU-affiliated
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground">
                Department of {name}
              </h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                {tagline}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto px-3.5 py-2 rounded-xl bg-card border border-border text-xs text-muted-foreground shadow-xs">
              <Building2 className="h-4 w-4 text-primary shrink-0" />
              <span>Academic Block • GEC Kishanganj</span>
            </div>
          </div>
        </div>
      </header>

      {/* ── 2. Content Sections ── */}
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-10">
        {/* Overview & In-Charge Contact */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          <div className="lg:col-span-8 rounded-2xl border border-border bg-card p-4 sm:p-8 shadow-xs space-y-4 min-w-0">
            <div className="flex items-center gap-2 pb-3 border-b border-border">
              <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                <Building2 className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-foreground">
                  Departmental Overview &amp; Objectives
                </h2>
                <p className="text-[11px] text-muted-foreground">Curricular mandate and institutional focus</p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {overview}
            </p>

            {hodMessage && (
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs space-y-1">
                <span className="font-bold text-primary block uppercase tracking-wider text-[10px]">
                  Message from Head of Department
                </span>
                <p className="text-muted-foreground italic leading-relaxed">
                  &ldquo;{hodMessage}&rdquo;
                </p>
              </div>
            )}

            <div className="pt-4 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Department Head</span>
                <p className="text-xs font-bold text-foreground mt-0.5 truncate">{hodName}</p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Faculty</span>
                <p className="text-xs font-bold text-foreground mt-0.5">
                  {facultyList.length > 0 ? `${facultyList.length} listed` : "Not listed"}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-bold text-muted-foreground uppercase">Affiliated University</span>
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  Bihar Engineering University, Patna
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block border-b border-border pb-2">
                Departmental Leadership
              </span>
              <div>
                <div className="font-bold text-foreground text-sm">{hodName}</div>
                <div className="text-[11px] text-primary font-medium">Head of Department ({code})</div>
              </div>
              <div className="space-y-2 pt-1 text-xs">
                {hodEmail && (
                  <a
                    href={`mailto:${hodEmail}`}
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors truncate"
                  >
                    <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="truncate font-mono text-[11px]">{hodEmail}</span>
                  </a>
                )}
                {hodPhone && (
                  <a
                    href={`tel:${hodPhone}`}
                    className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="font-mono text-[11px]">{hodPhone}</span>
                  </a>
                )}
                {!hodEmail && !hodPhone && (
                  <p className="text-[11px] text-muted-foreground">Contact details are not listed.</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
              <div className="flex items-center gap-2 pb-2.5 mb-3 border-b border-border">
                <FlaskConical className="h-4 w-4 text-primary" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                  Specialized Laboratories
                </h3>
              </div>

              {labList.length > 0 ? (
                <ul className="space-y-2 text-xs">
                  {labList.map((lab, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-muted-foreground">
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                      <span>{lab}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground italic">
                  Laboratory infrastructure details coming soon.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Highlights */}
        {(placementStats || achievements || clubActivities) && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {placementStats && (
              <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-2">
                <div className="flex items-center gap-2 text-primary font-bold text-xs">
                  <Award className="h-4 w-4" />
                  <span>Placement Statistics</span>
                </div>
                <p className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed">
                  {placementStats}
                </p>
              </div>
            )}

            {achievements && (
              <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-2">
                <div className="flex items-center gap-2 text-primary font-bold text-xs">
                  <Sparkles className="h-4 w-4" />
                  <span>Key Departmental Achievements</span>
                </div>
                <p className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed">
                  {achievements}
                </p>
              </div>
            )}

            {clubActivities && (
              <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-2">
                <div className="flex items-center gap-2 text-primary font-bold text-xs">
                  <Layers className="h-4 w-4" />
                  <span>Technical Societies &amp; Activities</span>
                </div>
                <p className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed">
                  {clubActivities}
                </p>
              </div>
            )}
          </section>
        )}

        {/* ── Faculty Directory with Real Backend Credentials & Photos ── */}
        <section className="space-y-5">
          <div className="flex items-center gap-2.5 pb-2 border-b border-border">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold">Department Faculty</h2>
              <p className="text-xs text-muted-foreground">Faculty profiles and academic areas</p>
            </div>
          </div>

          {facultyList.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {facultyList.map((member, idx) => {
                const profileSlug = member.id || (member.email ? member.email.split("@")[0] : `faculty-${idx}`);

                return (
                  <div
                    key={idx}
                    className="rounded-2xl border border-border bg-card p-5 shadow-xs flex flex-col justify-between hover:border-primary/40 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-3.5">
                        <FacultyGridAvatar
                          avatarUrl={member.avatarUrl}
                          name={member.name}
                        />

                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-primary uppercase tracking-wider block truncate">
                            {member.role}
                          </span>
                          <h3 className="text-sm sm:text-base font-bold text-foreground truncate">
                            {member.name}
                          </h3>
                          {member.qualification && (
                            <p className="text-[11px] font-medium text-muted-foreground truncate">
                              {member.qualification}
                            </p>
                          )}
                        </div>
                      </div>

                      {member.specialization && (
                        <p className="text-xs text-muted-foreground pt-1 line-clamp-2">
                          <span className="font-semibold text-foreground">Specialization:</span> {member.specialization}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-border flex flex-wrap items-center justify-between gap-2">
                      {member.email && (
                        <a
                          href={`mailto:${member.email}`}
                          className="inline-flex min-h-10 sm:min-h-8 items-center gap-1.5 text-xs font-semibold text-primary hover:underline min-w-0 max-w-full sm:max-w-[60%]"
                        >
                          <Mail className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{member.email}</span>
                        </a>
                      )}

                      <Link
                        href={`/faculty/${profileSlug}`}
                        className="inline-flex min-h-11 sm:min-h-8 items-center gap-1 rounded-lg bg-primary/10 border border-primary/20 px-3 py-1.5 text-[11px] font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-all shrink-0 cursor-pointer"
                      >
                        <span>View Profile</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
              No faculty profiles are currently listed.
            </div>
          )}
        </section>

        {intakeCapacity > 0 && (
          <section className="space-y-5">
            {curriculumList.length > 0 ? (
              <SemesterCurriculum departmentName={name} curricula={curriculumList} />
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 border-b border-border pb-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold sm:text-lg">
                      Curriculum Scheme &amp; Semester Credits
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Select a semester to view its complete syllabus
                    </p>
                  </div>
                </div>
                <div className="rounded-2xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
                  The current curriculum is not available here. Please contact the department for the latest syllabus.
                </div>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
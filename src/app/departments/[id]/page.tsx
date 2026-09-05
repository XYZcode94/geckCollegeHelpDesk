import React from "react";
import { notFound } from "next/navigation";
import { DEPARTMENTS, Department as StaticDepartment } from "@/data/departments";
import prisma from "@/lib/prisma";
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
  Layers,
  FileText
} from "lucide-react";
import Link from "next/link";

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  const staticIds = Object.keys(DEPARTMENTS).map((id) => ({ id }));
  try {
    const dbDepts = await prisma.department.findMany({
      select: { id: true, code: true },
    });
    const combined = new Set([
      ...staticIds.map((s) => s.id),
      ...dbDepts.map((d) => d.code.toLowerCase()),
      ...dbDepts.map((d) => d.id),
    ]);
    return Array.from(combined).map((id) => ({ id }));
  } catch {
    return staticIds;
  }
}

export default async function DepartmentDetailPage({ params }: Props) {
  const { id } = await params;
  const normalizedId = id.toLowerCase().trim();

  // 1. Fetch from PostgreSQL Database
  let dbDept: any = null;
  try {
    dbDept = await prisma.department.findFirst({
      where: {
        OR: [
          { id: normalizedId },
          { code: { equals: normalizedId, mode: "insensitive" } },
        ],
      },
      include: {
        hod: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
          },
        },
        publicProfile: true,
      },
    });
  } catch (error) {
    console.error("Database department fetch failed, falling back to static:", error);
    dbDept = null;
  }

  // 2. Resolve Static Fallback
  const staticDept: StaticDepartment | undefined = 
    DEPARTMENTS[normalizedId] || 
    Object.values(DEPARTMENTS).find((d) => d.code.toLowerCase() === normalizedId);

  // If neither DB nor static registry matches, render 404
  if (!dbDept && !staticDept) {
    notFound();
  }

  // 3. Normalize Department Data with Required Fallback Terms
  const code = dbDept?.code || staticDept?.code || normalizedId.toUpperCase();
  const name = dbDept?.name || staticDept?.name || "Engineering Department";
  const establishedYear = staticDept?.establishedYear || 2019;
  const intakeCapacity = staticDept?.intakeCapacity || 60;
  
  const tagline = 
    staticDept?.tagline || 
    "Advancing excellence in engineering education, innovation, and technological research.";

  const overview = 
    dbDept?.description || 
    dbDept?.publicProfile?.labOverview || 
    staticDept?.overview || 
    "Program overview and departmental structure to be updated soon.";

  // HOD Information resolution
  const hodName = 
    dbDept?.publicProfile?.hodName || 
    dbDept?.hod?.fullName || 
    staticDept?.hodName || 
    "To be appointed soon";

  const hodEmail = 
    dbDept?.publicProfile?.hodEmail || 
    dbDept?.hod?.email || 
    `hod.${code.toLowerCase()}@geckishanganj.ac.in`;

  const hodPhone = 
    dbDept?.publicProfile?.hodPhone || 
    dbDept?.hod?.phone || 
    "+91 1800-001-9911";

  const hodMessage = dbDept?.publicProfile?.hodMessage || null;

  // Facilities & Laboratory parsing
  let labList: string[] = [];
  if (dbDept?.publicProfile?.facilities) {
    labList = dbDept.publicProfile.facilities
      .split("\n")
      .map((l: string) => l.trim())
      .filter((l: string) => l.length > 0);
  } else if (staticDept?.labs && staticDept.labs.length > 0) {
    labList = staticDept.labs;
  }

  // Additional Highlights (Placement, Achievements, Clubs)
  const placementStats = dbDept?.publicProfile?.placementStats || null;
  const achievements = dbDept?.publicProfile?.achievements || null;
  const clubActivities = dbDept?.publicProfile?.clubActivities || null;

  // Faculty Members
  const facultyList = staticDept?.faculty || [];

  // Curriculum Schemes
  const curriculumList = staticDept?.curriculum || [];

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors">
      
      {/* ── Header Banner ─────────────────────────────────── */}
      <section className="border-b border-border bg-card py-10 sm:py-12 transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/departments"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Departments
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center rounded-md bg-primary/10 border border-primary/20 px-2.5 py-1 text-xs font-bold text-primary uppercase">
              {code}
            </span>
            <span className="text-xs text-muted-foreground">
              Est. {establishedYear} • Intake: {intakeCapacity} Seats/Year
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 font-medium">
              AICTE Approved • BEU Affiliated
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Department of {name}
          </h1>
          <p className="mt-3 max-w-3xl text-sm sm:text-base text-muted-foreground leading-relaxed">
            {tagline}
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 space-y-12">
        
        {/* ── Overview & Laboratories Grid ──────────────────── */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Program Overview */}
          <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-xs">
            <h2 className="text-lg sm:text-xl font-bold mb-3 flex items-center gap-2 text-card-foreground">
              <Building2 className="h-5 w-5 text-primary" />
              Department Overview
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {overview}
            </p>

            {/* HOD Message Callout if present in CMS */}
            {hodMessage && (
              <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-4 text-xs space-y-1">
                <span className="font-bold text-primary block uppercase tracking-wider text-[10px]">
                  Message from Head of Department
                </span>
                <p className="text-muted-foreground italic leading-relaxed">
                  &ldquo;{hodMessage}&rdquo;
                </p>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-border grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-[11px] font-semibold text-muted-foreground uppercase">HOD In-Charge</span>
                <p className="text-xs sm:text-sm font-bold text-foreground mt-0.5 truncate">{hodName}</p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-muted-foreground uppercase">Core Faculty</span>
                <p className="text-xs sm:text-sm font-bold text-foreground mt-0.5">
                  {facultyList.length > 0 ? `${facultyList.length} Members` : "Faculty data coming soon"}
                </p>
              </div>
              <div>
                <span className="text-[11px] font-semibold text-muted-foreground uppercase">Affiliation</span>
                <p className="text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  BEU Patna (AICTE)
                </p>
              </div>
            </div>
          </div>

          {/* Laboratories & In-Charge Contact */}
          <div className="space-y-6">
            
            {/* Labs Card */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-xs">
              <h2 className="text-base font-bold mb-4 flex items-center gap-2 text-card-foreground">
                <FlaskConical className="h-5 w-5 text-primary" />
                Specialized Laboratories
              </h2>
              {labList.length > 0 ? (
                <ul className="space-y-2.5">
                  {labList.map((lab, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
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

            {/* HOD Quick Contact Box */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs text-xs space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block border-b border-border pb-2">
                Departmental Desk & Contact
              </span>
              <div>
                <div className="font-bold text-foreground text-sm">{hodName}</div>
                <div className="text-[11px] text-muted-foreground">Head of Department ({code})</div>
              </div>
              <div className="space-y-1.5 pt-1">
                <a
                  href={`mailto:${hodEmail}`}
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors truncate"
                >
                  <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="truncate">{hodEmail}</span>
                </a>
                <a
                  href={`tel:${hodPhone}`}
                  className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>{hodPhone}</span>
                </a>
              </div>
            </div>

          </div>
        </section>

        {/* ── Dynamic Highlights (Placements / Research / Student Hubs) ── */}
        {(placementStats || achievements || clubActivities) && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                  <span>Key Achievements</span>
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
                  <span>Technical & Society Activities</span>
                </div>
                <p className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed">
                  {clubActivities}
                </p>
              </div>
            )}
          </section>
        )}

        {/* ── Faculty Directory ─────────────────────────────── */}
        <section className="space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold">Faculty Directory</h2>
              <p className="text-xs text-muted-foreground">Distinguished professors, research scholars, and academic mentors</p>
            </div>
          </div>

          {facultyList.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {facultyList.map((member, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs flex flex-col justify-between hover:border-primary/40 transition-colors"
                >
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-primary uppercase tracking-wider block">
                      {member.role}
                    </span>
                    <h3 className="text-base font-bold text-foreground">{member.name}</h3>
                    <p className="text-xs font-medium text-muted-foreground">{member.qualification}</p>
                    <p className="text-xs text-muted-foreground pt-1.5">
                      <span className="font-semibold text-foreground">Specialization:</span> {member.specialization}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-border">
                    <a
                      href={`mailto:${member.email}`}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline truncate max-w-full"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{member.email}</span>
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
              Faculty member directory to be updated soon.
            </div>
          )}
        </section>

        {/* ── Academic Curriculum Scheme ────────────────────── */}
        <section className="space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold">Course Scheme & Curriculum</h2>
              <p className="text-xs text-muted-foreground">Semester structure, subject codes, and course credits</p>
            </div>
          </div>

          {curriculumList.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {curriculumList.map((sem, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <h3 className="text-sm font-bold text-foreground mb-4 pb-2 border-b border-border flex items-center justify-between">
                      <span>{sem.semester}</span>
                      <span className="text-[11px] text-muted-foreground font-normal">
                        {sem.courses.reduce((sum, c) => sum + c.credits, 0)} Total Credits
                      </span>
                    </h3>

                    <div className="space-y-2.5">
                      {sem.courses.map((course, cIdx) => (
                        <div key={cIdx} className="text-xs flex items-start justify-between gap-3">
                          <div>
                            <span className="font-mono text-[10px] font-bold text-primary block">
                              {course.code}
                            </span>
                            <span className="font-medium text-foreground">{course.title}</span>
                          </div>
                          <span className="shrink-0 px-1.5 py-0.5 rounded bg-muted text-[10px] font-semibold text-muted-foreground">
                            {course.credits} Cr
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
              Semester curriculum schemes to be updated soon.
            </div>
          )}
        </section>

      </main>
    </div>
  );
}
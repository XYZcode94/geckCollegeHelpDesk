import React from "react";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import GoBackLink from "@/components/navigation/GoBackLink";
import { DEPARTMENTS } from "@/data/departments";
import { FacultyGridAvatar } from "@/components/faculty/FacultyGridAvatar";
import { resolveFacultyPhoto } from "@/lib/facultyPhotoResolver";
import {
  Mail,
  Phone,
  MapPin,
  Briefcase,
  GraduationCap,
  Award,
  BookOpen,
  Building2,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Faculty Profile",
  description: "Faculty profile information at Government Engineering College Kishanganj.",
  robots: { index: false, follow: false },
};

interface Props {
  params: Promise<{ id: string }>;
}

interface JsonFacultyEntry {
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
  bio?: string;
  office?: string;
}

interface ResolvedFaculty {
  id?: string | null;
  fullName: string;
  designation: string;
  departmentName: string;
  departmentCode: string;
  email: string | null;
  phone: string | null;
  avatarUrl: string | null;
  office: string | null;
  bio: string | null;
  qualifications: string[];
  researchInterests: string[];
  isRegistered: boolean;
}

export default async function FacultyProfilePage({ params }: Props) {
  const { id } = await params;
  const cleanId = id.trim().toLowerCase();
  const readableQuery = cleanId.replace(/[-_]/g, " ");

  let matchedFaculty: ResolvedFaculty | null = null;

  try {
    // 1. Search by stable unique identifier in FacultyMember table
    const facultyRecord = await (prisma as unknown as { facultyMember?: any })?.facultyMember?.findFirst({
      where: {
        OR: [
          { id: cleanId },
          { facultyCode: { equals: cleanId, mode: "insensitive" } },
          { email: { equals: cleanId, mode: "insensitive" } },
        ],
      },
      include: {
        department: true,
        staff: {
          select: { id: true, avatarUrl: true, phone: true },
        },
      },
    }).catch(() => null);

    if (facultyRecord) {
      const { effectivePhotoUrl } = resolveFacultyPhoto({
        personalPhotoUrl: facultyRecord.staff?.avatarUrl || null,
        defaultPhotoUrl: facultyRecord.defaultPhotoUrl || null,
        stableId: facultyRecord.facultyCode,
        email: facultyRecord.email,
        fullName: facultyRecord.fullName,
      });

      matchedFaculty = {
        id: facultyRecord.facultyCode,
        fullName: facultyRecord.fullName,
        designation: facultyRecord.designation,
        departmentName: facultyRecord.department?.name || "Department not listed",
        departmentCode: facultyRecord.department?.code || "",
        email: facultyRecord.email,
        phone: facultyRecord.staff?.phone || facultyRecord.phone || null,
        avatarUrl: effectivePhotoUrl,
        office: facultyRecord.office || null,
        bio: facultyRecord.bio || null,
        qualifications: facultyRecord.qualification ? [facultyRecord.qualification] : [],
        researchInterests: facultyRecord.specialization ? [facultyRecord.specialization] : [],
        isRegistered: Boolean(facultyRecord.staff),
      };
    }

    // 2. Fallback: Search operational Staff table by unique employee ID or email
    if (!matchedFaculty) {
      const dbStaff = await prisma.staff.findFirst({
        where: {
          OR: [
            { id: cleanId },
            { employeeId: { equals: cleanId, mode: "insensitive" } },
            { email: { equals: cleanId, mode: "insensitive" } },
          ],
        },
        include: {
          primaryDepartment: {
            include: { publicProfile: true },
          },
          facultyProfile: true,
        },
      });

      if (dbStaff) {
        let qualifications: string[] = [];
        let researchInterests: string[] = [];
        let bio: string | null = null;
        let office: string | null = null;

        // Check department JSON for enriched academic credentials
        const rawFacultyList = dbStaff.primaryDepartment?.publicProfile?.facultyMembers;
        if (Array.isArray(rawFacultyList)) {
          const match = (rawFacultyList as unknown as JsonFacultyEntry[]).find(
            (f) => (f.email || "").toLowerCase().trim() === dbStaff.email.toLowerCase().trim()
          );
          if (match) {
            if (match.qualification) qualifications = [match.qualification];
            if (match.specialization) researchInterests = [match.specialization];
            if (match.bio) bio = match.bio;
            if (match.office) office = match.office;
          }
        }

        const { effectivePhotoUrl } = resolveFacultyPhoto({
          personalPhotoUrl: dbStaff.avatarUrl,
          defaultPhotoUrl: dbStaff.facultyProfile?.defaultPhotoUrl || null,
          stableId: dbStaff.employeeId,
          email: dbStaff.email,
          fullName: dbStaff.fullName,
        });

        matchedFaculty = {
          id: dbStaff.employeeId,
          fullName: dbStaff.fullName,
          designation: dbStaff.designation,
          departmentName:
            dbStaff.department || dbStaff.primaryDepartment?.name || "Department not listed",
          departmentCode: dbStaff.primaryDepartment?.code || "",
          email: dbStaff.email,
          phone: dbStaff.phone || null,
          avatarUrl: effectivePhotoUrl,
          office,
          bio,
          qualifications,
          researchInterests,
          isRegistered: true,
        };
      }
    }

    // 3. Fallback: Search Department JSON profiles
    if (!matchedFaculty) {
      const allDepts = await prisma.department.findMany({
        include: { publicProfile: true },
      });

      for (const d of allDepts) {
        const rawFaculty = d.publicProfile?.facultyMembers;
        if (Array.isArray(rawFaculty)) {
          const jsonFaculty = rawFaculty as unknown as JsonFacultyEntry[];
          const found = jsonFaculty.find((f) => {
            const fEmail = (f.email || "").toLowerCase().trim();
            const fId = (f.id || "").toLowerCase().trim();
            const fName = (f.name || f.fullName || "").toLowerCase();
            const slug = fName.replace(/[^a-z0-9]+/g, "-");

            return (
              fEmail === cleanId ||
              fId === cleanId ||
              slug === cleanId ||
              fEmail.startsWith(cleanId) ||
              fName.includes(readableQuery)
            );
          });

          if (found) {
            const cleanEmail = (found.email || "").toLowerCase().trim();
            const staffRecord = cleanEmail
              ? await prisma.staff.findFirst({
                  where: { email: { equals: cleanEmail, mode: "insensitive" } },
                  select: { id: true, employeeId: true, avatarUrl: true, phone: true },
                })
              : null;

            const stableId = staffRecord?.employeeId || found.id || cleanEmail.split("@")[0] || `FAC-${d.code}`;
            const facultyName = found.name || found.fullName || "Faculty Member";

            const { effectivePhotoUrl } = resolveFacultyPhoto({
              personalPhotoUrl: staffRecord?.avatarUrl || null,
              defaultPhotoUrl: found.image || found.avatarUrl || null,
              stableId,
              email: cleanEmail,
              fullName: facultyName,
            });

            matchedFaculty = {
              id: stableId,
              fullName: facultyName,
              designation: found.role || found.designation || "Faculty member",
              departmentName: d.name,
              departmentCode: d.code,
              email: found.email || null,
              phone: staffRecord?.phone || found.phone || null,
              avatarUrl: effectivePhotoUrl,
              office: found.office || null,
              bio: found.bio || null,
              qualifications: found.qualification ? [found.qualification] : [],
              researchInterests: found.specialization ? [found.specialization] : [],
              isRegistered: Boolean(staffRecord),
            };
            break;
          }
        }
      }
    }
  } catch (error) {
    console.error("Database faculty search error:", error);
  }

  // 4. Fallback: Search static dataset
  if (!matchedFaculty) {
    for (const dKey of Object.keys(DEPARTMENTS)) {
      const dept = DEPARTMENTS[dKey];
      if (Array.isArray(dept.faculty)) {
        const found = dept.faculty.find((f, idx) => {
          const fEmail = (f.email || "").toLowerCase().trim();
          const fName = f.name.toLowerCase();
          const slug = fName.replace(/[^a-z0-9]+/g, "-");
          const generatedId = `emp-${dept.code.toLowerCase()}-${idx + 1}`;

          return (
            fEmail === cleanId ||
            slug === cleanId ||
            generatedId === cleanId ||
            fEmail.startsWith(cleanId) ||
            fName.includes(readableQuery)
          );
        });

        if (found) {
          const cleanEmail = (found.email || "").toLowerCase().trim();
          const stableId = cleanEmail ? cleanEmail.split("@")[0] : `FAC-${dept.code}`;

          const { effectivePhotoUrl } = resolveFacultyPhoto({
            personalPhotoUrl: null,
            defaultPhotoUrl: (found as { image?: string }).image || null,
            stableId,
            email: cleanEmail,
            fullName: found.name,
          });

          matchedFaculty = {
            id: stableId,
            fullName: found.name,
            designation: found.role || "Faculty member",
            departmentName: dept.name,
            departmentCode: dept.code,
            email: found.email || null,
            phone: found.phone || null,
            avatarUrl: effectivePhotoUrl,
            office: null,
            bio: null,
            qualifications: found.qualification ? [found.qualification] : [],
            researchInterests: found.specialization ? [found.specialization] : [],
            isRegistered: false,
          };
          break;
        }
      }
    }
  }

  if (!matchedFaculty) {
    notFound();
  }

  const {
    fullName,
    designation,
    departmentName,
    departmentCode,
    email,
    phone,
    office,
    bio,
    avatarUrl,
    qualifications,
    researchInterests,
    isRegistered,
  } = matchedFaculty;

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      <header className="border-b border-border bg-linear-to-b from-muted/40 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumbs" className="mb-4">
            <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
              <li>
                <GoBackLink departmentName={departmentName} />
              </li>
              <li>•</li>
              <li className="font-semibold text-foreground break-words">
                {fullName}
              </li>
            </ol>
          </nav>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col min-[420px]:flex-row items-start min-[420px]:items-center gap-4 sm:gap-5 min-w-0">
              {/* Isolated Client Avatar: Falls back cleanly to initials if the file fails or 404s */}
              <FacultyGridAvatar avatarUrl={avatarUrl} name={fullName} />

              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    <Briefcase className="h-3 w-3" />
                    {designation}
                  </span>

                  {isRegistered ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <UserCheck className="h-3 w-3" /> Verified ERP Account
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-md bg-muted border border-border px-2 py-0.5 text-xs font-semibold text-muted-foreground">
                      <ShieldCheck className="h-3 w-3" /> Institutional Directory
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground break-words">
                  {fullName}
                </h1>

                <p className="text-xs sm:text-sm text-muted-foreground font-medium flex items-start sm:items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5 sm:mt-0" />
                  <span>
                    {departmentName} {departmentCode && `(${departmentCode})`}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto">
              {email && (
                <a
                  href={`mailto:${email}`}
                  className="inline-flex min-h-11 sm:min-h-10 items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 transition-all cursor-pointer"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Send Email</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            {bio && (
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-3">
                <h2 className="text-sm sm:text-base font-bold text-card-foreground flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 text-primary" />
                  <span>Professional Profile &amp; Biography</span>
                </h2>
                <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                  {bio}
                </p>
              </section>
            )}

            {qualifications.length > 0 && (
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-3">
                <h2 className="text-sm sm:text-base font-bold text-card-foreground flex items-center gap-2">
                  <Award className="h-4 w-4 text-primary" />
                  <span>Academic Qualifications</span>
                </h2>
                <ul className="space-y-2">
                  {qualifications.map((qual, idx) => (
                    <li
                      key={idx}
                      className="flex items-center gap-2.5 text-xs sm:text-sm text-foreground bg-muted/30 p-2.5 rounded-xl border border-border/60"
                    >
                      <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                      <span>{qual}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {researchInterests.length > 0 && (
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-3">
                <h2 className="text-sm sm:text-base font-bold text-card-foreground flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" />
                  <span>Research Interests &amp; Core Expertise</span>
                </h2>
                <div className="flex flex-wrap gap-2">
                  {researchInterests.map((interest, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center rounded-xl bg-primary/10 border border-primary/20 px-3 py-1.5 text-xs font-semibold text-primary"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-24 h-fit">
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-5">
              <h3 className="text-sm font-bold text-foreground pb-3 border-b border-border">
                Contact &amp; Office Details
              </h3>

              <div className="space-y-3 text-xs">
                {office && (
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                        Office / Cabin
                      </span>
                      <span className="font-semibold text-foreground">{office}</span>
                    </div>
                  </div>
                )}

                {email && (
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                        Email
                      </span>
                      <a
                        href={`mailto:${email}`}
                        className="inline-flex min-h-9 items-center font-mono font-semibold text-primary hover:underline break-all"
                      >
                        {email}
                      </a>
                    </div>
                  </div>
                )}

                {phone && (
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                        Contact Number
                      </span>
                      <a
                        href={`tel:${phone}`}
                        className="inline-flex min-h-9 items-center font-mono font-semibold text-foreground hover:underline"
                      >
                        {phone}
                      </a>
                    </div>
                  </div>
                )}
              </div>

              {!office && !email && !phone && (
                <p className="text-xs text-muted-foreground">Contact details are not listed.</p>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
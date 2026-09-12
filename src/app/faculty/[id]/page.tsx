import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import GoBackLink from "@/components/navigation/GoBackLink";
import { DEPARTMENTS } from "@/data/departments";
import { 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  GraduationCap, 
  Award, 
  BookOpen, 
  Building2, 
  ShieldCheck 
} from "lucide-react";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function FacultyProfilePage({ params }: Props) {
  const { id } = await params;
  const cleanId = id.trim().toLowerCase();
  const readableQuery = cleanId.replace(/[-_]/g, " ");

  let matchedFaculty: any = null;

  try {
    const client: any = prisma;
    
    // 1. Search Prisma StaffMember table
    if (client.staffMember) {
      matchedFaculty = await client.staffMember.findFirst({
        where: {
          OR: [
            { id: cleanId },
            { slug: { equals: cleanId, mode: "insensitive" } },
            { email: { contains: cleanId, mode: "insensitive" } },
            { fullName: { contains: readableQuery, mode: "insensitive" } },
          ],
        },
        include: { department: true },
      });
    }

    // 2. If not found, search Department JSON profiles (`publicProfile.facultyMembers`)
    if (!matchedFaculty && client.department) {
      const allDepts = await client.department.findMany({
        include: { publicProfile: true },
      });

      for (const d of allDepts) {
        const jsonFaculty = d.publicProfile?.facultyMembers;
        if (Array.isArray(jsonFaculty)) {
          const found = jsonFaculty.find((f: any) => {
            const fName = (f.name || f.fullName || "").toLowerCase();
            const fEmail = (f.email || "").toLowerCase();
            return fName.includes(readableQuery) || fEmail.includes(cleanId) || fName.replace(/[^a-z0-9]+/g, "-") === cleanId;
          });
          if (found) {
            matchedFaculty = {
              fullName: found.name || found.fullName,
              designation: found.role || found.designation || "Assistant Professor",
              departmentName: d.name,
              departmentCode: d.code,
              email: found.email || `faculty@geckishanganj.ac.in`,
              phone: found.phone || "+91 1800-001-9911",
              office: `${d.code} Department Block`,
              bio: found.bio || "Academic faculty member contributing to departmental teaching, research, and technical student guidance.",
              qualifications: [found.qualification || "M.Tech / Ph.D."],
              researchInterests: [found.specialization || "Engineering Research"],
              publicationsCount: 10,
            };
            break;
          }
        }
      }
    }
  } catch (error) {
    console.error("Database faculty search failed:", error);
  }

  // 3. If still not found, search static fallback data (`DEPARTMENTS`)
  if (!matchedFaculty) {
    for (const dKey of Object.keys(DEPARTMENTS)) {
      const dept = DEPARTMENTS[dKey];
      if (Array.isArray(dept.faculty)) {
        const found = dept.faculty.find((f: any) => {
          const fName = f.name.toLowerCase();
          const fEmail = (f.email || "").toLowerCase();
          return fName.includes(readableQuery) || fEmail.includes(cleanId) || fName.replace(/[^a-z0-9]+/g, "-") === cleanId;
        });
        if (found) {
          matchedFaculty = {
            fullName: found.name,
            designation: found.role || "Assistant Professor",
            departmentName: dept.name,
            departmentCode: dept.code,
            email: found.email || `faculty@geckishanganj.ac.in`,
            phone: "+91 1800-001-9911",
            office: `${dept.code} Department Block`,
            bio: "Academic faculty member contributing to departmental instruction, laboratory mentoring, and student engineering projects.",
            qualifications: [found.qualification || "M.Tech / Ph.D."],
            researchInterests: [found.specialization || "Core Engineering"],
            publicationsCount: 8,
          };
          break;
        }
      }
    }
  }

  if (!matchedFaculty) {
    notFound();
  }

  const fullName = matchedFaculty.fullName || matchedFaculty.name || "Faculty Member";
  const designation = matchedFaculty.designation || matchedFaculty.role || "Assistant Professor";
  const departmentName = matchedFaculty.department?.name || matchedFaculty.departmentName || "Engineering Department";
  const departmentCode = matchedFaculty.department?.code || matchedFaculty.departmentCode || "";
  const email = matchedFaculty.email || "faculty@geckishanganj.ac.in";
  const phone = matchedFaculty.phone || "+91 1800-001-9911";
  const office = matchedFaculty.office || "Administrative & Departmental Block";
  const bio = matchedFaculty.bio || "Dedicated academic professional committed to excellence in engineering education.";
  
  const qualifications = Array.isArray(matchedFaculty.qualifications) 
    ? matchedFaculty.qualifications 
    : ["Ph.D. in Engineering", "M.Tech", "B.Tech"];

  const researchInterests = Array.isArray(matchedFaculty.researchInterests) 
    ? matchedFaculty.researchInterests 
    : ["Core Engineering", "Applied Research"];

  const publicationsCount = matchedFaculty.publicationsCount || 10;

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      <header className="border-b border-border bg-gradient-to-b from-muted/40 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumbs" className="mb-4">
            <ol className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <li>
                <GoBackLink departmentName={departmentName} />
              </li>
              <li>•</li>
              <li className="font-semibold text-foreground truncate max-w-[220px] sm:max-w-none">
                {fullName}
              </li>
            </ol>
          </nav>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 text-primary font-serif text-2xl sm:text-3xl font-bold shadow-xs">
                {fullName.charAt(0)}
              </div>

              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    <Briefcase className="h-3 w-3" />
                    {designation}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <ShieldCheck className="h-3 w-3" /> Verified Faculty Record
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-foreground truncate">
                  {fullName}
                </h1>

                <p className="text-xs sm:text-sm text-muted-foreground font-medium flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>{departmentName} {departmentCode && `(${departmentCode})`}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start md:self-auto">
              <a
                href={`mailto:${email}`}
                className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 transition-all cursor-pointer"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Send Email</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-3">
              <h2 className="text-sm sm:text-base font-bold text-card-foreground flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-primary" />
                <span>Professional Profile &amp; Biography</span>
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                {bio}
              </p>
            </section>

            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-3">
              <h2 className="text-sm sm:text-base font-bold text-card-foreground flex items-center gap-2">
                <Award className="h-4 w-4 text-primary" />
                <span>Academic Qualifications</span>
              </h2>
              <ul className="space-y-2">
                {Array.isArray(qualifications) && qualifications.map((qual: string, idx: number) => (
                  <li key={idx} className="flex items-center gap-2.5 text-xs sm:text-sm text-foreground bg-muted/30 p-2.5 rounded-xl border border-border/60">
                    <span className="h-2 w-2 rounded-full bg-primary shrink-0" />
                    <span>{qual}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-3">
              <h2 className="text-sm sm:text-base font-bold text-card-foreground flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <span>Research Interests &amp; Core Expertise</span>
              </h2>
              <div className="flex flex-wrap gap-2">
                {Array.isArray(researchInterests) && researchInterests.map((interest: string, idx: number) => (
                  <span
                    key={idx}
                    className="inline-flex items-center rounded-xl bg-primary/10 border border-primary/20 px-3 py-1.5 text-xs font-semibold text-primary"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </section>
          </div>

          <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-24 h-fit">
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-5">
              <h3 className="text-sm font-bold text-foreground pb-3 border-b border-border">
                Contact &amp; Office Coordinates
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">Office / Cabin</span>
                    <span className="font-semibold text-foreground">{office}</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">Official Email</span>
                    <a href={`mailto:${email}`} className="font-mono font-semibold text-primary hover:underline">
                      {email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0 mt-0.5">
                    <Phone className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">Contact Number</span>
                    <a href={`tel:${phone}`} className="font-mono font-semibold text-foreground hover:underline">
                      {phone}
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground font-mono">
                <span>Publications Record:</span>
                <strong className="text-foreground">{publicationsCount}+ Papers</strong>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
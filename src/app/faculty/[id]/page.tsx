import React from "react";
import { notFound } from "next/navigation";
import GoBackLink from "@/components/navigation/GoBackLink";
import { FacultyGridAvatar } from "@/components/faculty/FacultyGridAvatar";
import { findCanonicalFacultyByIdentifier } from "@/lib/canonicalFaculty";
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

export default async function FacultyProfilePage({ params }: Props) {
  const { id } = await params;
  const matchedFaculty = await findCanonicalFacultyByIdentifier(id).catch(() => null);

  if (!matchedFaculty) {
    notFound();
  }

  const {
    fullName,
    designation,
    email,
    phone,
    office,
    bio,
    photoUrl: avatarUrl,
    qualifications,
    researchInterests,
    isRegistered,
  } = matchedFaculty;
  const departmentName = matchedFaculty.department?.name || "";
  const departmentCode = matchedFaculty.department?.code || "";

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
import React from "react";
import { notFound } from "next/navigation";
import { DEPARTMENTS } from "@/data/departments";
import { 
  Building2, 
  GraduationCap, 
  Users, 
  BookOpen, 
  FlaskConical, 
  Mail, 
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Award
} from "lucide-react";
import Link from "next/link";

export async function generateStaticParams() {
  return Object.keys(DEPARTMENTS).map((id) => ({ id }));
}

export default async function DepartmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const dept = DEPARTMENTS[id.toLowerCase()];

  if (!dept) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors">
      
      {/* Header Banner */}
      <section className="border-b border-border bg-card py-12 transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/departments"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-primary mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Departments
          </Link>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-bold text-primary uppercase">
              {dept.code}
            </span>
            <span className="text-xs text-muted-foreground">
              Est. {dept.establishedYear} • Intake: {dept.intakeCapacity} Seats/Year
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Department of {dept.name}
          </h1>
          <p className="mt-3 max-w-3xl text-base text-muted-foreground">
            {dept.tagline}
          </p>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 space-y-16">
        
        {/* Department Overview & Key Labs */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Program Overview
            </h2>
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {dept.overview}
            </p>

            <div className="mt-8 pt-6 border-t border-border grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase">HOD</span>
                <p className="text-sm font-bold text-foreground mt-0.5">{dept.hodName}</p>
              </div>
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase">Faculty Strength</span>
                <p className="text-sm font-bold text-foreground mt-0.5">{dept.faculty.length} Core Members</p>
              </div>
              <div>
                <span className="text-xs font-semibold text-muted-foreground uppercase">Accreditation</span>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">Tier-1 NBA</p>
              </div>
            </div>
          </div>

          {/* Research & Lab Facilities */}
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <FlaskConical className="h-5 w-5 text-primary" />
              Specialized Laboratories
            </h2>
            <ul className="space-y-3">
              {dept.labs.map((lab, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-xs text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>{lab}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Faculty Directory */}
        <section className="space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Faculty Directory</h2>
              <p className="text-xs text-muted-foreground">Distinguished professors, research scholars, and academic coordinators</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dept.faculty.map((member, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between hover:border-primary/40 transition-colors"
              >
                <div className="space-y-2">
                  <span className="text-[11px] font-semibold text-primary uppercase tracking-wider block">
                    {member.role}
                  </span>
                  <h3 className="text-lg font-bold text-foreground">{member.name}</h3>
                  <p className="text-xs font-medium text-muted-foreground">{member.qualification}</p>
                  <p className="text-xs text-muted-foreground pt-2">
                    <span className="font-semibold text-foreground">Specialization:</span> {member.specialization}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-border">
                  <a
                    href={`mailto:${member.email}`}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-primary hover:underline"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    {member.email}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Academic Curriculum */}
        <section className="space-y-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Course Curriculum & Scheme</h2>
              <p className="text-xs text-muted-foreground">Semester-wise structure, course codes, and credit distributions</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dept.curriculum.map((sem, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-base font-bold text-foreground mb-4 pb-2 border-b border-border flex items-center justify-between">
                    <span>{sem.semester}</span>
                    <span className="text-xs text-muted-foreground font-normal">
                      {sem.courses.reduce((sum, c) => sum + c.credits, 0)} Total Credits
                    </span>
                  </h3>

                  <div className="space-y-3">
                    {sem.courses.map((course, cIdx) => (
                      <div key={cIdx} className="text-xs flex items-start justify-between gap-3">
                        <div>
                          <span className="font-mono text-[11px] font-bold text-primary block">
                            {course.code}
                          </span>
                          <span className="font-medium text-foreground">{course.title}</span>
                        </div>
                        <span className="shrink-0 px-2 py-0.5 rounded-md bg-muted text-[10px] font-semibold text-muted-foreground">
                          {course.credits} Cr
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}
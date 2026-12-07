"use client";

import { useMemo, useState } from "react";
import { BookOpen, GraduationCap, Layers3, X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export interface CurriculumCourseItem {
  code: string;
  title: string;
  credits: number;
  type?: string;
  lectureHours?: number | null;
  lectureHoursDisplay?: string | null;
  tutorialHours?: number | null;
  practicalHours?: number | null;
  duration?: string | null;
}

export interface CurriculumSemesterItem {
  semester: string;
  semesterNumber?: number | null;
  specialization?: string | null;
  courses: CurriculumCourseItem[];
}

interface SemesterCardData {
  number: number;
  curricula: CurriculumSemesterItem[];
  courses: CurriculumCourseItem[];
}

interface SemesterCurriculumProps {
  departmentName: string;
  curricula: CurriculumSemesterItem[];
}

function getSemesterNumber(semester: CurriculumSemesterItem) {
  if (semester.semesterNumber != null) return semester.semesterNumber;
  const parsedNumber = semester.semester.match(/\d+/)?.[0];
  if (parsedNumber) return Number(parsedNumber);

  const romanNumeral = semester.semester.match(/semester\s+([ivx]+)/i)?.[1]?.toUpperCase();
  const romanSemesterNumbers: Record<string, number> = {
    I: 1,
    II: 2,
    III: 3,
    IV: 4,
    V: 5,
    VI: 6,
    VII: 7,
    VIII: 8,
  };
  return romanNumeral ? romanSemesterNumbers[romanNumeral] ?? null : null;
}

function isTheoryCourse(course: CurriculumCourseItem) {
  const type = course.type?.trim().toLowerCase().replace(/[\s-]+/g, "_");
  return (
    !["lab", "practical", "project", "internship"].includes(type || "") &&
    (course.practicalHours ?? 0) <= 0
  );
}

function getLtp(course: CurriculumCourseItem) {
  return `${course.lectureHoursDisplay ?? course.lectureHours ?? "—"} / ${course.tutorialHours ?? "—"} / ${course.practicalHours ?? "—"}`;
}

function getCourseType(course: CurriculumCourseItem) {
  return (
    course.type
      ?.trim()
      .replace(/[_-]+/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase()) || "—"
  );
}

function getCourseTypeStyle(course: CurriculumCourseItem) {
  const type = course.type?.trim().toLowerCase().replace(/[_-]+/g, " ");
  switch (type) {
    case "theory":
      return "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-300";
    case "practical":
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300";
    case "lab":
      return "border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-300";
    case "project":
      return "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-300";
    case "elective":
      return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300";
    default:
      return "border-border bg-muted/60 text-muted-foreground";
  }
}

function CourseTypeBadge({ course }: { course: CurriculumCourseItem }) {
  return (
    <span
      className={`inline-flex max-w-full items-center rounded-full border px-3 py-1 text-xs font-semibold leading-4 ${getCourseTypeStyle(course)}`}
    >
      {getCourseType(course)}
    </span>
  );
}

function CourseName({ course }: { course: CurriculumCourseItem }) {
  return (
    <div className="min-w-0">
      <p className="break-words text-sm font-semibold leading-5 text-foreground">
        {course.title}
      </p>
      {course.duration && (
        <p className="mt-1 text-xs leading-4 text-muted-foreground">
          Duration: {course.duration}
        </p>
      )}
    </div>
  );
}

function CourseTable({ courses }: { courses: CurriculumCourseItem[] }) {
  return (
    <>
      <div className="grid grid-cols-1 gap-3 bg-muted/10 p-3 md:grid-cols-2 lg:hidden">
        {courses.map((course, index) => (
          <article
            key={`${course.code}-${course.title}-${index}`}
            className={`min-w-0 space-y-3 rounded-xl border border-border/80 p-4 ${
              index % 2 === 0 ? "bg-background" : "bg-muted/25"
            }`}
          >
            <div className="flex min-w-0 items-start justify-between gap-3">
              <span className="min-w-0 break-all font-mono text-sm font-semibold text-primary">
                {course.code || "—"}
              </span>
              <CourseTypeBadge course={course} />
            </div>
            <CourseName course={course} />
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border/80 pt-3 text-sm">
              <div className="min-w-0">
                <dt className="text-xs font-medium text-muted-foreground">L-T-P</dt>
                <dd className="mt-0.5 font-mono font-medium tabular-nums text-foreground">
                  {getLtp(course)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-muted-foreground">Credits</dt>
                <dd className="mt-0.5 font-semibold tabular-nums text-foreground">
                  {course.credits}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>

      <div className="hidden lg:block">
        <table className="w-full table-fixed border-collapse text-left text-sm">
          <caption className="sr-only">
            Course code, subject name, L-T-P, credits, and type
          </caption>
          <colgroup>
            <col className="w-[17%]" />
            <col className="w-[43%]" />
            <col className="w-[17%]" />
            <col className="w-[10%]" />
            <col className="w-[13%]" />
          </colgroup>
          <thead className="bg-muted/70 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <tr>
              <th scope="col" className="border-b border-border px-4 py-3.5">
                Course Code
              </th>
              <th scope="col" className="border-b border-border px-4 py-3.5">
                Subject Name
              </th>
              <th scope="col" className="border-b border-border px-3 py-3.5 text-center">
                L-T-P
              </th>
              <th scope="col" className="border-b border-border px-2 py-3.5 text-center">
                Credits
              </th>
              <th scope="col" className="border-b border-border px-3 py-3.5">
                Type
              </th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course, index) => (
              <tr
                key={`${course.code}-${course.title}-${index}`}
                className={`align-top transition-colors hover:bg-primary/5 ${
                  index % 2 === 0 ? "bg-background" : "bg-muted/20"
                }`}
              >
                <td className="break-all border-b border-border/70 px-4 py-4 font-mono text-sm font-semibold text-primary">
                  {course.code || "—"}
                </td>
                <td className="border-b border-border/70 px-4 py-4">
                  <CourseName course={course} />
                </td>
                <td className="border-b border-border/70 px-3 py-4 text-center font-mono text-sm font-medium tabular-nums text-foreground">
                  {getLtp(course)}
                </td>
                <td className="border-b border-border/70 px-2 py-4 text-center text-sm font-semibold tabular-nums text-foreground">
                  {course.credits}
                </td>
                <td className="border-b border-border/70 px-3 py-4">
                  <CourseTypeBadge course={course} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function SemesterCurriculum({
  departmentName,
  curricula,
}: SemesterCurriculumProps) {
  const [selectedSemester, setSelectedSemester] = useState<SemesterCardData | null>(null);

  const semesterCards = useMemo(() => {
    const curriculaBySemester = new Map<number, CurriculumSemesterItem[]>();

    for (const semester of curricula) {
      const number = getSemesterNumber(semester);
      if (number == null || number < 1) continue;

      const entries = curriculaBySemester.get(number) || [];
      entries.push(semester);
      curriculaBySemester.set(number, entries);
    }

    const lastSemester = Math.max(8, ...curriculaBySemester.keys());
    return Array.from({ length: lastSemester }, (_, index) => {
      const number = index + 1;
      const semesterCurricula = curriculaBySemester.get(number) || [];

      return {
        number,
        curricula: semesterCurricula,
        courses: semesterCurricula.flatMap((semester) => semester.courses),
      };
    });
  }, [curricula]);

  const semesterTitle = selectedSemester
    ? `Semester ${selectedSemester.number}`
    : "Semester syllabus";
  const theoryCourses =
    selectedSemester?.courses.filter(isTheoryCourse) || [];
  const practicalCourses =
    selectedSemester?.courses.filter((course) => !isTheoryCourse(course)) || [];
  const specializations = selectedSemester
    ? Array.from(
        new Set(
          selectedSemester.curricula
            .map((semester) => semester.specialization)
            .filter((specialization): specialization is string => Boolean(specialization))
        )
      )
    : [];
  const totalCredits = selectedSemester?.courses.length
    ? selectedSemester.courses.reduce((total, course) => total + course.credits, 0)
    : null;

  return (
    <Dialog
      open={selectedSemester !== null}
      onOpenChange={(open) => {
        if (!open) setSelectedSemester(null);
      }}
    >
      <section className="space-y-5">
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

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {semesterCards.map((semester) => {
            const credits = semester.courses.reduce(
              (total, course) => total + course.credits,
              0
            );
            const hasSyllabus = semester.courses.length > 0;
            const specializations = Array.from(
              new Set(
                semester.curricula
                  .map((entry) => entry.specialization)
                  .filter((specialization): specialization is string => Boolean(specialization))
              )
            );

            return (
              <DialogTrigger
                key={semester.number}
                onClick={() => setSelectedSemester(semester)}
                render={
                  <button
                    type="button"
                    className="group flex min-h-32 flex-col justify-between rounded-2xl border border-border bg-card p-4 text-left shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transform-none motion-reduce:transition-none sm:min-h-36 sm:p-5"
                  />
                }
              >
                <span className="flex w-full flex-wrap items-start justify-between gap-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-muted px-2 py-1 text-[10px] font-semibold text-muted-foreground shrink-0">
                    {hasSyllabus ? `${semester.courses.length} courses` : "Not listed"}
                  </span>
                </span>
                <span className="mt-4 block">
                  <span className="block text-sm font-bold text-foreground sm:text-base">
                    Semester {semester.number}
                  </span>
                  <span className="mt-1 block text-xs font-medium text-muted-foreground">
                    {hasSyllabus ? `${credits} total credits` : "Credits not listed"}
                  </span>
                  {specializations.length > 0 && (
                    <span className="mt-2 block truncate text-[10px] font-medium text-primary">
                      {specializations.join(", ")}
                    </span>
                  )}
                </span>
              </DialogTrigger>
            );
          })}
        </div>
      </section>

      <DialogContent
        showCloseButton={false}
        className="fixed inset-x-0 bottom-0 top-auto left-0 flex max-h-[90dvh] w-full max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-b-none rounded-t-2xl p-0 text-foreground shadow-2xl duration-200 data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom-5 data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-bottom-5 motion-reduce:animate-none motion-reduce:transition-none sm:inset-auto sm:top-1/2 sm:left-1/2 sm:max-h-[85dvh] sm:w-[calc(100%-2rem)] sm:max-w-4xl sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:data-open:zoom-in-95 sm:data-open:slide-in-from-bottom-0 sm:data-closed:zoom-out-95 sm:data-closed:slide-out-to-bottom-0"
      >
        <header className="sticky top-0 z-10 flex shrink-0 items-start justify-between gap-4 border-b border-border bg-popover/95 px-4 py-4 backdrop-blur sm:px-6 sm:py-5">
          <div className="min-w-0">
            <DialogTitle className="text-base font-bold text-foreground sm:text-xl">
              {semesterTitle}
            </DialogTitle>
            <DialogDescription className="mt-1 text-xs text-muted-foreground">
              {departmentName}
              {totalCredits != null && ` · ${totalCredits} total credits`}
            </DialogDescription>
            {specializations.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {specializations.map((specialization) => (
                  <span
                    key={specialization}
                    className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary"
                  >
                    {specialization}
                  </span>
                ))}
              </div>
            )}
          </div>
          <DialogClose
            aria-label="Close syllabus"
            render={
              <button
                type="button"
                className="flex h-11 w-11 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer"
              />
            }
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </DialogClose>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6 sm:py-5">
          {selectedSemester?.courses.length ? (
            <div className="space-y-6">
              {[
                {
                  title: "Theory",
                  courses: theoryCourses,
                  icon: BookOpen,
                },
                {
                  title: "Labs & Projects",
                  courses: practicalCourses,
                  icon: Layers3,
                },
              ].map(({ title, courses, icon: Icon }) =>
                courses.length > 0 ? (
                  <section key={title} aria-labelledby={`syllabus-${title.replace(/\W+/g, "-").toLowerCase()}`}>
                    <div className="mb-3 flex items-center gap-2 border-b border-border pb-2">
                      <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                      <h3
                        id={`syllabus-${title.replace(/\W+/g, "-").toLowerCase()}`}
                        className="text-sm font-bold text-foreground"
                      >
                        {title}
                      </h3>
                      <span className="text-[11px] text-muted-foreground">
                        {courses.length} courses
                      </span>
                    </div>
                    <div className="overflow-hidden rounded-xl border border-border/80">
                      <CourseTable courses={courses} />
                    </div>
                  </section>
                ) : null
              )}
            </div>
          ) : (
            <div className="flex min-h-40 flex-col items-center justify-center gap-2 text-center">
              <BookOpen className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm font-semibold text-foreground">
                Syllabus not listed
              </p>
              <p className="max-w-sm text-xs text-muted-foreground">
                No course details are currently available for {semesterTitle}.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

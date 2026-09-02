import React from "react";
import Link from "next/link";
import { DEPARTMENTS } from "@/data/departments";
import { BackToHome } from "@/components/navigation/BackToHome";
import { ArrowRight } from "lucide-react";

export default function DepartmentsIndexPage() {
  const departmentsList = Object.values(DEPARTMENTS);

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors">
      
      {/* Header Banner */}
      <section className="border-b border-border bg-card/60 backdrop-blur-md py-10 transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Standard Breadcrumb Navigation */}
          <BackToHome currentPage="Academic Departments" />

          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-semibold text-primary">
              Academic Programs
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
              Academic Departments & Specializations
            </h1>
            <p className="mt-3 text-base text-muted-foreground">
              Explore industry-aligned engineering degree programs, research laboratories, faculty rosters, and curriculum schemes.
            </p>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {departmentsList.map((dept) => (
            <Link
              key={dept.id}
              href={`/departments/${dept.id}`}
              className="group rounded-3xl border border-border bg-card p-6 shadow-sm hover:border-primary/50 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-primary bg-primary/10 border border-primary/20 px-2.5 py-1 rounded-full">
                    {dept.code}
                  </span>
                  <span className="text-xs text-muted-foreground">Est. {dept.establishedYear}</span>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                    {dept.name}
                  </h2>
                  <p className="mt-2 text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                    {dept.overview}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-xs font-semibold text-primary">
                <span>View Faculty & Syllabus</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
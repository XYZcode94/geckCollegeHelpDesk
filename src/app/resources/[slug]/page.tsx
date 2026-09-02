import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { resourcesData } from "@/data/resourcesData";
import {
  ArrowLeft,
  Download,
  CheckCircle2,
  Phone,
  Mail,
  MapPin,
  AlertTriangle,
  FileText,
  Table,
  UserCheck,
  ChevronRight,
  ShieldCheck,
  ArrowUpRight,
  Layers,
  Sparkles,
} from "lucide-react";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return Object.keys(resourcesData).map((slug) => ({
    slug: slug,
  }));
}

export default async function DedicatedResourcePage({ params }: Props) {
  const { slug } = await params;
  const resource = resourcesData[slug.toLowerCase()];

  if (!resource) {
    notFound();
  }

  const otherResources = Object.values(resourcesData).filter(
    (item) => item.slug !== resource.slug
  );

  return (
    <div className="min-h-screen bg-background text-foreground pb-16 transition-colors duration-300">
      {/* ── Compact Hero Header ─────────────────────────────────── */}
      <header className="border-b border-border bg-card/60 backdrop-blur-sm py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb Navigation */}
          <nav aria-label="Breadcrumbs" className="mb-3">
            <ol className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <li>
                <Link
                  href="/resources"
                  className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All Resources</span>
                </Link>
              </li>
              <li className="flex items-center">
                <ChevronRight className="h-3 w-3 text-muted-foreground/40" />
              </li>
              <li className="text-foreground font-semibold truncate max-w-[200px] sm:max-w-none">
                {resource.title}
              </li>
            </ol>
          </nav>

          {/* Main Title & Action Strip */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-3xl">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                  <Layers className="h-3 w-3" />
                  {resource.category}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-md border border-border">
                  {resource.badge}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                  <ShieldCheck className="h-3 w-3" /> Verified Portal
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
                {resource.title}
              </h1>

              <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2">
                {resource.description}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <a
                href={`mailto:${resource.contactPerson.email}`}
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow-sm hover:opacity-90 transition-all"
              >
                <Mail className="h-3.5 w-3.5" />
                <span>Contact In-Charge</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* ── Main Layout (7:5 Ratio with Viewport Scrolled Sidebar) ── */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* Notice Alert if present */}
        {resource.importantNotice && (
          <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 p-3.5 text-destructive text-xs">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong className="font-bold">Official Guideline: </strong>
              {resource.importantNotice}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ── Left Column: Operations, Table & Downloads (7 cols) ── */}
          <div className="lg:col-span-7 space-y-6">
            {/* Overview & Key Facilities */}
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
              <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-card-foreground">
                    Overview & Operations
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    Resource breakdown and institutional specifications
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground">
                {resource.summary}
              </p>

              <div className="mt-5 border-t border-border pt-4">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-3">
                  Key Facilities & Features
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {resource.keyFeatures.map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-border/80 bg-muted/20 p-3 text-xs text-foreground"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Interactive Data Matrix / Table */}
            {resource.tables && (
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <Table className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-card-foreground">
                      {resource.tables.heading}
                    </h2>
                    <p className="text-[11px] text-muted-foreground">
                      Standardized structure matrix and schedules
                    </p>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-xl border border-border">
                  <table className="w-full text-left text-xs text-muted-foreground">
                    <thead className="border-b border-border bg-muted/50 text-foreground font-semibold uppercase tracking-wider text-[10px]">
                      <tr>
                        {resource.tables.columns.map((col, idx) => (
                          <th key={idx} className="py-2.5 px-3">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {resource.tables.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-muted/40 transition-colors">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`py-2.5 px-3 ${
                                cIdx === 0 ? "font-semibold text-foreground" : ""
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Downloadable Documents */}
            {resource.downloads && resource.downloads.length > 0 && (
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
                <div className="flex items-center gap-2 pb-3 mb-4 border-b border-border">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-card-foreground">
                      Official Documents & Downloadable Kits
                    </h2>
                    <p className="text-[11px] text-muted-foreground">
                      Authorized forms, circulars, and reference guides
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {resource.downloads.map((doc, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-xl border border-border/80 bg-muted/20 p-3 hover:border-primary/40 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold text-[11px]">
                          {doc.type}
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-foreground">
                            {doc.name}
                          </h4>
                          <span className="text-[10px] text-muted-foreground font-mono">
                            Size: {doc.size}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm hover:bg-primary/10 hover:text-primary transition-all"
                        title="Download Document"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* ── Right Column: Viewport-Constrained Scrollable Box (5 cols) ── */}
          <aside className="lg:col-span-5 lg:sticky lg:top-4 lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-border">
            {/* Resource In-Charge Card */}
            <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Resource Lead
                  </span>
                  <h3 className="text-sm font-bold text-foreground truncate">
                    {resource.contactPerson.name}
                  </h3>
                  <p className="text-[11px] text-primary font-medium truncate">
                    {resource.contactPerson.role}
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2 border-t border-border pt-3 text-xs">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="text-[11px] truncate">{resource.contactPerson.office}</span>
                </div>

                <a
                  href={`mailto:${resource.contactPerson.email}`}
                  className="flex items-center gap-2 rounded-lg bg-muted/20 p-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="font-mono text-[11px] truncate">{resource.contactPerson.email}</span>
                </a>

                <a
                  href={`tel:${resource.contactPerson.phone}`}
                  className="flex items-center gap-2 rounded-lg bg-muted/20 p-2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="font-mono text-[11px]">{resource.contactPerson.phone}</span>
                </a>
              </div>
            </div>

            {/* Directory / Other Portals Navigation */}
            {otherResources.length > 0 && (
              <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-border">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Other Resources & Portals
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {otherResources.length} items
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  {otherResources.slice(0, 6).map((other) => (
                    <Link
                      key={other.slug}
                      href={`/resources/${other.slug}`}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-muted-foreground bg-muted/20 hover:bg-muted/60 hover:text-foreground transition-colors"
                    >
                      <span className="truncate">{other.title}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}
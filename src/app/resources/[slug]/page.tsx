import React from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { createPageMetadata, normalizeRouteSlug } from "@/lib/seo";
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
  ShieldCheck,
  ArrowUpRight,
  Layers,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

interface DataMatrixPayload {
  heading?: string;
  columns?: string[];
  rows?: string[][];
}

interface AttachmentItemPayload {
  name: string;
  url?: string;
  size?: string;
  type?: string;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const normalizedSlug = normalizeRouteSlug(slug);
  if (!normalizedSlug) {
    return {
      title: "Resource Not Found",
      robots: { index: false, follow: false },
    };
  }

  try {
    const item = await prisma.campusResource.findFirst({
      where: { slug: { equals: normalizedSlug, mode: "insensitive" }, isActive: true },
      select: { title: true, description: true },
    });
    if (item) {
      return createPageMetadata({
        path: `/resources/${normalizedSlug}`,
        title: item.title,
        description: item.description,
      });
    }
  } catch (error) {
    console.warn("Resource metadata lookup failed:", error);
  }

  return {
    title: "Resource Not Found",
    robots: { index: false, follow: false },
  };
}

export async function generateStaticParams() {
  try {
    const dbSlugs = await prisma.campusResource.findMany({
      where: { isActive: true },
      select: { slug: true },
    });
    return dbSlugs.map((r) => ({ slug: r.slug }));
  } catch {
    return [];
  }
}

export default async function DedicatedResourcePage({ params }: Props) {
  const { slug } = await params;
  const normalizedSlug = normalizeRouteSlug(slug);
  if (!normalizedSlug) notFound();

  // Redirect notices slug directly to circulars feed
  if (normalizedSlug === "notices") {
    redirect("/notices");
  }

  let dbResource: any = null;
  let otherResources: { slug: string; title: string }[] = [];

  try {
    const [found, allList] = await Promise.all([
      prisma.campusResource.findFirst({
        where: {
          slug: { equals: normalizedSlug, mode: "insensitive" },
          isActive: true,
        },
      }),
      prisma.campusResource.findMany({
        where: { isActive: true },
        select: { slug: true, title: true },
        orderBy: { title: "asc" },
      }),
    ]);

    dbResource = found;
    otherResources = allList.filter((item) => item.slug.toLowerCase() !== normalizedSlug);
  } catch (err) {
    console.error("Database lookup failed for resource slug:", err);
  }

  // If record doesn't exist in PostgreSQL, trigger 404
  if (!dbResource) {
    notFound();
  }

  const title: string = dbResource.title;
  const category: string = dbResource.category || "Student Services";
  const badge: string = dbResource.badge || "Official Desk";
  const description: string = dbResource.description || "";
  const summary: string = dbResource.summary || dbResource.description || "";
  const guideline: string | null = dbResource.importantNotice || null;
  const keyFeatures: string[] = Array.isArray(dbResource.keyFeatures) ? dbResource.keyFeatures : [];

  const tableData: DataMatrixPayload | null =
    dbResource.tables && typeof dbResource.tables === "object" && !Array.isArray(dbResource.tables)
      ? (dbResource.tables as DataMatrixPayload)
      : null;

  const downloads: AttachmentItemPayload[] = Array.isArray(dbResource.downloads)
    ? (dbResource.downloads as AttachmentItemPayload[])
    : [];

  const contact = (dbResource.contactPerson as Record<string, unknown> | null) || null;
  const contactPerson =
    contact &&
    (contact.name || contact.role || contact.office || contact.email || contact.phone)
      ? {
          name: typeof contact.name === "string" ? contact.name.trim() : "",
          role: typeof contact.role === "string" ? contact.role.trim() : "",
          office: typeof contact.office === "string" ? contact.office.trim() : "",
          email: typeof contact.email === "string" ? contact.email.trim() : "",
          phone: typeof contact.phone === "string" ? contact.phone.trim() : "",
        }
      : null;

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* ── 1. Header ── */}
      <header className="border-b border-border bg-gradient-to-b from-muted/50 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumbs" className="mb-4">
            <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
              <li>
                <Link
                  href="/resources"
                  className="inline-flex min-h-9 items-center gap-1 hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All Resources</span>
                </Link>
              </li>
              <li>•</li>
              <li className="font-semibold text-foreground break-words">
                {title}
              </li>
            </ol>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-3xl space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  <Layers className="h-3 w-3" />
                  {category}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-md border border-border font-mono">
                  {badge}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-primary bg-accent px-2 py-0.5 rounded-md border border-primary/30">
                  <ShieldCheck className="h-3 w-3" /> Verified Portal
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground font-serif">
                {title}
              </h1>

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                {description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start md:self-auto">
              {dbResource.externalUrl && (
                <a
                  href={dbResource.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-xl border border-border bg-background px-3.5 py-2 text-xs font-bold text-foreground hover:bg-muted transition-all shadow-xs cursor-pointer"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>External Portal</span>
                </a>
              )}
              {contactPerson?.email && (
                <a
                  href={`mailto:${contactPerson.email}`}
                  className="inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 transition-all cursor-pointer"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Contact In-Charge</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── 2. Content Layout ── */}
      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-6">
        {guideline && (
          <div className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-destructive text-xs">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong className="font-bold">Important Desk Advisory: </strong>
              {guideline}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Operations, Table & Downloads (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Overview & Key Facilities */}
            <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-border">
                <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-card-foreground">
                    Overview &amp; Institutional Specifications
                  </h2>
                  <p className="text-[11px] text-muted-foreground">
                    Operational guidelines, eligibility, and service outline
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
                {summary}
              </p>

              {keyFeatures.length > 0 && (
                <div className="mt-5 border-t border-border pt-4">
                  <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-3">
                    Key Facilities &amp; Features
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {keyFeatures.map((feat, idx) => (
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
              )}
            </section>

            {/* Interactive Data Matrix / Dynamic Table */}
            {tableData &&
              tableData.columns &&
              tableData.columns.length > 0 &&
              tableData.rows &&
              tableData.rows.length > 0 && (
                <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-border">
                    <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                      <Table className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="text-sm sm:text-base font-bold text-card-foreground">
                        {tableData.heading || "Structured Information Matrix"}
                      </h2>
                      <p className="text-[11px] text-muted-foreground">
                        Standardized structure matrix and schedules
                      </p>
                    </div>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-border">
                    <table className="w-full text-left text-xs text-muted-foreground">
                      <thead className="border-b border-border bg-muted/40 text-foreground font-bold uppercase tracking-wider text-[10px]">
                        <tr>
                          {tableData.columns.map((col, idx) => (
                            <th key={idx} className="py-2.5 px-3 whitespace-nowrap">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {tableData.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-muted/30 transition-colors">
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
            {downloads.length > 0 && (
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-border">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <FileText className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-card-foreground">
                      Official Documents &amp; Downloadable Kits
                    </h2>
                    <p className="text-[11px] text-muted-foreground">
                      Authorized forms, circulars, and reference guides
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {downloads.map((doc, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row sm:items-center justify-between rounded-xl border border-border/80 bg-muted/20 p-3.5 hover:border-primary/40 transition-colors gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold text-[10px] shrink-0 uppercase font-mono">
                          {doc.type || "PDF"}
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-xs font-semibold text-foreground break-words sm:truncate">
                            {doc.name}
                          </h3>
                          {doc.size && (
                            <span className="text-[10px] text-muted-foreground font-mono block">
                              Size: {doc.size}
                            </span>
                          )}
                        </div>
                      </div>

                      {doc.url && (
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          download
                          className="inline-flex min-h-11 sm:min-h-9 w-full sm:w-auto items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-xs font-bold text-foreground shadow-xs hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all shrink-0 cursor-pointer"
                          title="Download Document"
                        >
                          <Download className="h-3.5 w-3.5" />
                          <span>Download</span>
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Sticky Sidebar (5 cols) */}
          <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-20 h-fit">
            {/* Resource Lead Card */}
            {contactPerson && (
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block">
                    Desk Coordinator
                  </span>
                  {contactPerson.name && (
                    <h3 className="text-sm font-bold text-foreground truncate">
                      {contactPerson.name}
                    </h3>
                  )}
                  {contactPerson.role && (
                    <p className="text-[11px] text-primary font-medium truncate">
                      {contactPerson.role}
                    </p>
                  )}
                </div>
              </div>

              {(contactPerson.office || contactPerson.email || contactPerson.phone) && (
              <div className="space-y-2 border-t border-border pt-3 text-xs">
                {contactPerson.office && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span className="text-[11px] truncate">{contactPerson.office}</span>
                </div>
                )}

                {contactPerson.email && (
                  <a
                    href={`mailto:${contactPerson.email}`}
                    className="flex items-center gap-2 rounded-lg bg-muted/30 p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="font-mono text-[11px] truncate">{contactPerson.email}</span>
                  </a>
                )}

                {contactPerson.phone && (
                  <a
                    href={`tel:${contactPerson.phone}`}
                    className="flex items-center gap-2 rounded-lg bg-muted/30 p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                  >
                    <Phone className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span className="font-mono text-[11px]">{contactPerson.phone}</span>
                  </a>
                )}
              </div>
              )}
            </div>
            )}

            {/* Other Portals Directory */}
            {otherResources.length > 0 && (
              <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-border">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Related Portals &amp; Services
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {otherResources.length} items
                  </span>
                </div>

                <div className="space-y-1.5 text-xs">
                  {otherResources.slice(0, 8).map((other) => (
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
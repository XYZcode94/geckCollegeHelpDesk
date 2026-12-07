import React from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import GrievanceCard from "@/components/GrievanceCard";
import prisma from "@/lib/prisma";
import { campusFeaturesData } from "@/data/campusData";
import { createPageMetadata, normalizeRouteSlug } from "@/lib/seo";
import {
  ArrowLeft,
  Sparkles,
  CheckCircle2,
  Mail,
  Phone,
  UserCheck,
  ShieldCheck,
  Building,
  ArrowUpRight,
  Layers,
  Compass,
  ExternalLink,
} from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const normalizedSlug = normalizeRouteSlug(slug);
  if (!normalizedSlug) {
    return {
      title: "Campus Page Not Found",
      robots: { index: false, follow: false },
    };
  }

  try {
    const item = await prisma.campusFeature.findFirst({
      where: { slug: { equals: normalizedSlug, mode: "insensitive" } },
      select: { name: true, description: true },
    });
    if (item) {
      return createPageMetadata({
        path: `/campus/${normalizedSlug}`,
        title: item.name,
        description: item.description,
      });
    }

    const club = await prisma.campusClub.findFirst({
      where: {
        isActive: true,
        OR: [
          { slug: { equals: normalizedSlug, mode: "insensitive" } },
          { slug: { equals: `/clubs/${normalizedSlug}`, mode: "insensitive" } },
          { slug: { equals: `clubs/${normalizedSlug}`, mode: "insensitive" } },
        ],
      },
      select: { name: true, description: true },
    });
    if (club) {
      return createPageMetadata({
        path: `/campus/${normalizedSlug}`,
        title: club.name,
        description: club.description,
      });
    }
  } catch (error) {
    console.warn("Campus metadata lookup failed; using static campus content:", error);
  }

  const staticFeature = campusFeaturesData[normalizedSlug];
  if (staticFeature) {
    return createPageMetadata({
      path: `/campus/${normalizedSlug}`,
      title: staticFeature.name,
      description: staticFeature.description,
    });
  }

  return {
    title: "Campus Page Not Found",
    robots: { index: false, follow: false },
  };
}

export async function generateStaticParams() {
  try {
    const [dbFeatures, dbClubs] = await Promise.all([
      prisma.campusFeature.findMany({ select: { slug: true } }).catch(() => []),
      prisma.campusClub.findMany({ select: { slug: true } }).catch(() => []),
    ]);

    const combinedStrings = new Set<string>([
      ...dbFeatures.map((f) => f.slug.toLowerCase()),
      ...dbClubs.map((c) => c.slug.replace(/^\/?clubs\//, "").toLowerCase()),
      "hostel",
      "mess",
      "eyantra-club",
      "codex-club",
      "sports-club",
      "music-cultural-club",
    ]);

    return Array.from(combinedStrings).map((slug) => ({ slug }));
  } catch {
    return [{ slug: "hostel" }, { slug: "mess" }];
  }
}

export default async function DedicatedCampusPage({ params }: Props) {
  const { slug } = await params;
  const normalizedSlug = normalizeRouteSlug(slug);
  if (!normalizedSlug) notFound();

  let dbItem: {
    name: string;
    category: string;
    tagline: string;
    description: string;
    bannerImage?: string | null;
    actionUrl?: string | null;
    actionLabel?: string | null;
    highlights: string[];
    scheduleData: {
      heading: string;
      items: Array<{ label: string; value: string }>;
    };
    coordinator: {
      name: string;
      role: string;
      email: string;
      phone: string;
    };
  } | null = null;

  let otherFeatures: Array<{ slug: string; name: string }> = [];

  try {
    // 1. Query live CampusFeature table
    const feature = await prisma.campusFeature.findFirst({
      where: { slug: { equals: normalizedSlug, mode: "insensitive" } },
    });

    if (feature) {
      dbItem = {
        name: feature.name,
        category: feature.category,
        tagline: feature.tagline,
        description: feature.description,
        bannerImage: (feature as { bannerImage?: string | null }).bannerImage || null,
        actionUrl: (feature as { actionUrl?: string | null }).actionUrl || null,
        actionLabel: (feature as { actionLabel?: string | null }).actionLabel || null,
        highlights: feature.highlights || [],
        scheduleData: (feature.scheduleData as {
          heading: string;
          items: Array<{ label: string; value: string }>;
        }) || { heading: "Schedule & Specifications", items: [] },
        coordinator: (feature.coordinator as {
          name: string;
          role: string;
          email: string;
          phone: string;
        }) || {
          name: "Faculty Coordinator",
          role: "In-Charge",
          email: "campus@geckishanganj.ac.in",
          phone: "+91 1800-001-9911",
        },
      };
    } else {
      // 2. Fallback check for CampusClub table
      const clubMatch = await prisma.campusClub.findFirst({
        where: {
          OR: [
            { slug: { equals: normalizedSlug, mode: "insensitive" } },
            { slug: { equals: `/clubs/${normalizedSlug}`, mode: "insensitive" } },
            { slug: { equals: `clubs/${normalizedSlug}`, mode: "insensitive" } },
          ],
        },
      });

      if (clubMatch) {
        const parsedFeatures = Array.isArray(clubMatch.features)
          ? (clubMatch.features as string[])
          : [];

        const defaultHighlights = [
          "Weekly algorithmic sprints and coding contests",
          "Open-source hackathons and engineering bootcamps",
          "Student project mentoring and peer editorial reviews",
        ];

        dbItem = {
          name: clubMatch.name,
          category: clubMatch.category ? `${clubMatch.category} Club` : "Technical Club",
          tagline: clubMatch.description ? clubMatch.description.slice(0, 80) : "Official Student Club",
          description: clubMatch.description || "Active student organization at GEC Kishanganj.",
          bannerImage: clubMatch.bannerImage || null,
          actionUrl: clubMatch.joinUrl || null,
          actionLabel: "Join Club Portal",
          highlights: parsedFeatures.length > 0 ? parsedFeatures : defaultHighlights,
          scheduleData: {
            heading: "Leadership & Meeting Details",
            items: [
              { label: "Faculty Advisor", value: clubMatch.facultyLead || "In-Charge" },
              { label: "Student Lead", value: clubMatch.studentLead || "Student Coordinator" },
              { label: "Contact Channel", value: clubMatch.contactMail || "Official Desk" },
              { label: "Meeting Hub", value: "Computer Science Lab Block" },
            ],
          },
          coordinator: {
            name: clubMatch.facultyLead || clubMatch.studentLead || "Faculty Advisor",
            role: clubMatch.facultyLead
              ? `Advisor (${clubMatch.studentLead ? `Lead: ${clubMatch.studentLead}` : "Faculty"})`
              : "Club In-Charge",
            email: clubMatch.contactMail || "campus@geckishanganj.ac.in",
            phone: "+91 1800-001-9911",
          },
        };
      }
    }

    const allDbFeatures = await prisma.campusFeature.findMany({
      select: { slug: true, name: true },
    });
    otherFeatures = allDbFeatures.filter((f) => f.slug.toLowerCase() !== normalizedSlug);
  } catch (err) {
    console.error("Database query failed on /campus/[slug]:", err);
  }

  // Built-in institutional fallback for Core Hostels & Dining if DB has not seeded
  if (!dbItem && (normalizedSlug === "hostel" || normalizedSlug === "campus/hostel")) {
    dbItem = {
      name: "Residential Hostel Blocks",
      category: "Living Infrastructure",
      tagline: "Eco-Friendly Safe Boarding for Engineering Scholars",
      description:
        "The permanent residential campus at Mahesh Bathana offers secure, fully-equipped hostels for undergraduate engineers. Amenities include 24/7 power backup, Wi-Fi coverage, reading lounges, and resident warden surveillance.",
      bannerImage: "/campus/hero.jpg",
      actionUrl: "/admission-help",
      actionLabel: "Hostel Fee & Allotment Rules",
      highlights: [
        "Biometric attendance entry and 24x7 security personnel",
        "High-speed fiber-optic Wi-Fi in each wing",
        "RO drinking water plants with regular TDS testing",
        "Common recreation room with indoor games & television",
      ],
      scheduleData: {
        heading: "Operating Norms & Curfew Schedule",
        items: [
          { label: "Morning Ingress", value: "06:00 AM" },
          { label: "Evening Curfew Roll Call", value: "07:30 PM" },
          { label: "Study Silent Hours", value: "09:00 PM – 06:00 AM" },
          { label: "Visitor Hours", value: "04:30 PM – 06:30 PM (Sun)" },
        ],
      },
      coordinator: {
        name: "Chief Hostel Warden",
        role: "Hostel Administrative Cell",
        email: "hostel@geckishanganj.ac.in",
        phone: "+91 1800-001-9911",
      },
    };
  } else if (!dbItem && normalizedSlug === "mess") {
    dbItem = {
      name: "Central Student Mess & Dining",
      category: "Living Infrastructure",
      tagline: "Nutritious & Hygienic Student Dining Halls",
      description:
        "Operated under student mess committee supervision and periodic administrative audits, the dining facility provides wholesome vegetarian and non-vegetarian meals following a scheduled weekly menu.",
      bannerImage: "/campus/library.jpg",
      actionUrl: "#specifications",
      actionLabel: "View Meal Timetable",
      highlights: [
        "Four structured daily meals (Breakfast, Lunch, Snacks, Dinner)",
        "Equipped with modern commercial steam cooking apparatus",
        "Monthly mess menu revisions decided by elected student representatives",
        "Water purifier plants with strict sanitation protocols",
      ],
      scheduleData: {
        heading: "Daily Dining Hall Timetable",
        items: [
          { label: "Breakfast Session", value: "07:30 AM – 09:00 AM" },
          { label: "Lunch Session", value: "12:30 PM – 02:30 PM" },
          { label: "Evening Tea & Snacks", value: "05:00 PM – 06:00 PM" },
          { label: "Dinner Session", value: "08:00 PM – 09:45 PM" },
        ],
      },
      coordinator: {
        name: "Mess In-Charge Officer",
        role: "Dining & Food Quality Committee",
        email: "mess@geckishanganj.ac.in",
        phone: "+91 1800-001-9911",
      },
    };
  } else if (!dbItem && campusFeaturesData[normalizedSlug]) {
    const feature = campusFeaturesData[normalizedSlug];
    dbItem = {
      name: feature.name,
      category: feature.category,
      tagline: feature.tagline,
      description: feature.description,
      bannerImage: null,
      actionUrl: null,
      actionLabel: null,
      highlights: feature.highlights,
      scheduleData: feature.scheduleOrCapacity,
      coordinator: feature.coordinator,
    };
  }

  if (!dbItem) {
    notFound();
  }

  const {
    name,
    category,
    tagline,
    description,
    bannerImage,
    actionUrl,
    actionLabel,
    highlights,
    scheduleData,
    coordinator,
  } = dbItem;

  const resolvedActionLabel =
    actionLabel ||
    (category.toLowerCase().includes("club")
      ? "Join / Register Club"
      : category.toLowerCase().includes("hostel")
      ? "Apply for Room Allocation"
      : category.toLowerCase().includes("mess") || category.toLowerCase().includes("dining")
      ? "View Mess Guidelines"
      : "Access Portal");

  const isExternalLink = actionUrl?.startsWith("http://") || actionUrl?.startsWith("https://");

  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      <header className="border-b border-border bg-gradient-to-b from-muted/50 via-background to-background pt-6 pb-10 sm:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumbs" className="mb-4">
            <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground">
              <li>
                <Link
                  href="/campus"
                  className="inline-flex min-h-9 items-center gap-1 hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Campus Hub</span>
                </Link>
              </li>
              <li>•</li>
              <li className="font-semibold text-foreground break-words capitalize">
                {name}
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
                <span className="inline-flex items-center gap-1 rounded-md bg-accent border border-primary/30 px-2 py-0.5 text-xs font-bold text-primary">
                  <ShieldCheck className="h-3 w-3" /> Active Campus Unit
                </span>
                <span className="text-xs text-muted-foreground font-mono">
                  Session 2026–2027
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground font-serif capitalize">
                {name}
              </h1>

              {tagline && (
                <p className="text-xs sm:text-sm font-semibold text-primary">
                  {tagline}
                </p>
              )}

              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                {description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
              {actionUrl ? (
                <a
                  href={actionUrl}
                  target={isExternalLink ? "_blank" : undefined}
                  rel={isExternalLink ? "noopener noreferrer" : undefined}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 transition-all cursor-pointer"
                >
                  <span>{resolvedActionLabel}</span>
                  {isExternalLink ? (
                    <ExternalLink className="h-3.5 w-3.5" />
                  ) : (
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  )}
                </a>
              ) : (
                <a
                  href={
                    category.toLowerCase().includes("club") && coordinator.email
                      ? `mailto:${coordinator.email}?subject=Membership Inquiry for ${encodeURIComponent(name)}`
                      : "#specifications"
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-xs hover:opacity-90 transition-all cursor-pointer"
                >
                  <span>
                    {category.toLowerCase().includes("club")
                      ? "Join / Inquire"
                      : "View Operating Specs"}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}

              {coordinator.email && (
                <a
                  href={`mailto:${coordinator.email}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground shadow-xs hover:bg-muted transition-all cursor-pointer"
                >
                  <Mail className="h-3.5 w-3.5" />
                  <span>Contact In-Charge</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-8">
        {/* Full-width Cover Banner */}
        {bannerImage && (
          <div className="relative w-full h-56 sm:h-72 md:h-80 rounded-2xl overflow-hidden border border-border bg-muted shadow-xs">
            <Image
              src={bannerImage}
              alt={name}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6 text-white">
              <span className="px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-xs text-[11px] font-mono uppercase tracking-wider font-bold">
                {category}
              </span>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            {highlights.length > 0 && (
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-border">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-card-foreground">
                      Key Facilities &amp; Highlights
                    </h2>
                    <p className="text-[11px] text-muted-foreground">
                      Core services, privileges, and infrastructure details
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {highlights.map((highlight, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 rounded-xl border border-border/80 bg-muted/20 p-3 text-xs text-foreground"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{highlight}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {scheduleData.items && scheduleData.items.length > 0 && (
              <section id="specifications" className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-border">
                  <div className="p-1.5 rounded-lg bg-primary/10 text-primary">
                    <Compass className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-bold text-card-foreground">
                      {scheduleData.heading}
                    </h2>
                    <p className="text-[11px] text-muted-foreground">
                      Operating timetables, venue capacities, and meeting details
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {scheduleData.items.map((entry, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-border/80 p-3 bg-muted/20"
                    >
                      <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                        {entry.label}
                      </span>
                      <div className="mt-1 text-xs sm:text-sm font-bold text-foreground">
                        {entry.value}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {otherFeatures.length > 0 && (
              <section className="rounded-2xl border border-border bg-card p-5 shadow-xs">
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-border">
                  <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                    <Building className="h-3.5 w-3.5 text-primary" />
                    Other Campus Facilities &amp; Societies
                  </span>
                  <span className="text-[10px] text-muted-foreground font-mono">
                    {otherFeatures.length} units
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {otherFeatures.slice(0, 6).map((other) => (
                    <Link
                      key={other.slug}
                      href={`/campus/${other.slug}`}
                      className="flex items-center justify-between rounded-xl px-3 py-2 text-muted-foreground bg-muted/20 hover:bg-muted/60 hover:text-foreground transition-colors"
                    >
                      <span className="truncate capitalize">{other.name}</span>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-24 h-fit">
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
                    <UserCheck className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-muted-foreground block">
                      Faculty / Student In-Charge
                    </span>
                    <h3 className="text-sm font-bold text-foreground truncate capitalize">
                      {coordinator.name}
                    </h3>
                    <p className="text-[11px] text-primary truncate font-medium">
                      {coordinator.role}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 ml-2">
                  {coordinator.email && (
                    <a
                      href={`mailto:${coordinator.email}`}
                      aria-label={`Email ${coordinator.name}`}
                      title={coordinator.email}
                      className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-xl sm:rounded-lg border border-border bg-muted/30 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                    >
                      <Mail className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    </a>
                  )}
                  {coordinator.phone && (
                    <a
                      href={`tel:${coordinator.phone}`}
                      aria-label={`Call ${coordinator.name}`}
                      title={coordinator.phone}
                      className="flex h-11 w-11 sm:h-9 sm:w-9 items-center justify-center rounded-xl sm:rounded-lg border border-border bg-muted/30 text-muted-foreground hover:text-primary transition-colors cursor-pointer"
                    >
                      <Phone className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            <GrievanceCard
              contextTitle={name}
              categoryDefault={category}
              recipientEmail={coordinator.email}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
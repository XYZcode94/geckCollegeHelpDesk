import React from "react";
import Link from "next/link";
import { Metadata } from "next";
import BackToHome from "@/components/navigation/BackToHome";
import {
  Network,
  FolderTree,
  ExternalLink,
  GraduationCap,
  Building,
  FileText,
  LifeBuoy,
  Compass,
} from "lucide-react";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  path: "/sitemap-directory",
  title: "Public Site Map & Navigation Tree",
  description:
    "Complete structural hierarchy and visual directory of public academic portals, departments, and services.",
  robots: { index: false, follow: true },
});

interface SiteNode {
  title: string;
  href: string;
  description?: string;
  children?: SiteNode[];
}

const PUBLIC_SITE_TREE: {
  category: string;
  icon: React.ComponentType<{ className?: string }>;
  nodes: SiteNode[];
}[] = [
  {
    category: "Institutional Overview",
    icon: Building,
    nodes: [
      {
        title: "Home Portal",
        href: "/",
        description: "Official landing desk, highlights, and principal circulars",
      },
      {
        title: "Campus & Hostels",
        href: "/campus",
        description: "Residential infrastructure, sports complex, and labs",
      },
      {
        title: "Admissions Desk",
        href: "/admission-help",
        description: "Eligibility criteria, counseling steps, and fee schedule",
      },
    ],
  },
  {
    category: "Academic Departments",
    icon: GraduationCap,
    nodes: [
      {
        title: "Computer Science & Engineering",
        href: "/departments/cse",
        description: "Faculty directory, lab syllabus, and department circulars",
      },
      {
        title: "AI & Machine Learning",
        href: "/departments/aiml",
        description: "Curriculum roadmap, computational setups, and projects",
      },
      {
        title: "Electronics & Communication",
        href: "/departments/ece",
        description: "VLSI/Embedded coursework and instrumentation laboratories",
      },
      {
        title: "Electrical Engineering",
        href: "/departments/ee",
        description: "Power grids, control systems, and power electronics",
      },
      {
        title: "Civil & Mechanical Wings",
        href: "/departments/core",
        description: "Surveying workshops, fluid mechanics, and manufacturing",
      },
    ],
  },
  {
    category: "Notices & Examination Desk",
    icon: FileText,
    nodes: [
      {
        title: "Notices & Circulars Board",
        href: "/notices",
        description: "Time-sensitive academic bulletins and holiday schedules",
      },
      {
        title: "Semester Examination Results",
        href: "/results",
        description: "Semester grade sheets and evaluation announcements",
      },
    ],
  },
  {
    category: "Student Support & Governance",
    icon: LifeBuoy,
    nodes: [
      {
        title: "Contact Desk & Helplines",
        href: "/contact",
        description: "24/7 security lines, departmental phone numbers, and maps",
      },
      {
        title: "Public Grievance Tracker",
        href: "/student/grievances/track",
        description: "Track status of submitted inquiries via Ticket ID",
      },
    ],
  },
];

export default function SitemapTreePage() {
  return (
    <div className="min-h-screen bg-background text-foreground pb-20 transition-colors duration-200">
      {/* Header */}
      <header className="border-b border-border bg-card/60 backdrop-blur-md py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <BackToHome currentPage="Site Map" className="mb-2" />
            <div className="flex items-center gap-2 text-[11px] font-mono font-semibold text-muted-foreground shrink-0">
              <Compass className="h-3.5 w-3.5 text-primary" />
              <span>PUBLIC_INDEX</span>
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-primary uppercase tracking-wider">
              <FolderTree className="h-3.5 w-3.5" />
              <span>Hierarchical Visual Map</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground mt-1">
              Public Site Directory
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl mt-1 leading-relaxed">
              Explore the index tree of all publicly indexable directories, department branches, and resource boards across the campus portal.
            </p>
          </div>
        </div>
      </header>

      {/* Main Hierarchical Tree */}
      <main className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {PUBLIC_SITE_TREE.map((section, idx) => {
            const Icon = section.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-border bg-card p-4 sm:p-6 shadow-2xs space-y-4 min-w-0"
              >
                {/* Category Header */}
                <div className="flex items-center gap-2.5 pb-3 border-b border-border">
                  <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 text-primary">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-foreground">
                      {section.category}
                    </h2>
                    <span className="text-[11px] text-muted-foreground font-mono">
                      {section.nodes.length} Index Points
                    </span>
                  </div>
                </div>

                {/* Tree Nodes */}
                <div className="relative pl-4 space-y-4 border-l-2 border-border/70 ml-3">
                  {section.nodes.map((node, nodeIdx) => (
                    <div key={nodeIdx} className="relative group">
                      {/* Tree Branch Horizontal Connector */}
                      <span className="absolute -left-[18px] top-3.5 h-[2px] w-3.5 bg-border/80 group-hover:bg-primary transition-colors" />

                      <Link
                        href={node.href}
                        className="block rounded-xl border border-border/80 bg-muted/20 p-3 hover:border-primary/40 hover:bg-muted/40 transition-all"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 min-w-0">
                          <span className="text-xs font-bold text-foreground group-hover:text-primary transition-colors">
                            {node.title}
                          </span>
                          <span className="text-[11px] font-mono text-muted-foreground group-hover:text-primary break-all sm:shrink-0">
                            {node.href}
                          </span>
                        </div>
                        {node.description && (
                          <p className="text-[11px] text-muted-foreground mt-1 leading-relaxed">
                            {node.description}
                          </p>
                        )}
                      </Link>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Tree Footer Guarantee */}
        <div className="mt-12 rounded-2xl border border-border bg-card/60 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-2 font-mono text-[11px] min-w-0">
            <Network className="h-4 w-4 text-primary shrink-0" />
            <span className="break-words">PROTECTED_ROUTES: EXCLUDED (/staff, /student, /api)</span>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
          >
            <span>Report missing link or routing discrepancy</span>
            <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      </main>
    </div>
  );
}
import type { Metadata } from "next";
import { Target, Compass, CheckCircle2 } from "lucide-react";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  path: "/about/vision-mission",
  title: "Institutional Vision & Mission",
  description: "The published vision, mission, and guiding purpose of Government Engineering College Kishanganj.",
});

export default function VisionMissionPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Vision & Mission
        </h1>
        <p className="mt-1 text-xs font-medium uppercase tracking-widest text-primary">
          Guiding Philosophy & Purpose
        </p>
      </div>

      {/* Vision */}
      <div className="rounded-xl border border-border bg-card p-5 sm:p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Target className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-lg font-bold text-foreground">
            Our Vision
          </h2>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
          To create engineers who are intellectually capable, innovative, and entrepreneurial professionals, generating new knowledge for the benefit and upliftment of society.
        </p>
      </div>

      {/* Mission */}
      <div className="rounded-xl border border-border bg-card p-5 sm:p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Compass className="h-5 w-5" />
          </div>
          <h2 className="font-serif text-lg font-bold text-foreground">
            Our Mission
          </h2>
        </div>

        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
          <li className="flex items-start gap-3">
            <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
            <span>
              To create knowledge for the benefit of society through collaborative and individual technical efforts.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
            <span>
              To provide students with a comprehensive engineering education while assisting them in developing professional skills and acquiring competencies in their fields.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
            <span>
              Meet the industrial and technological needs of the eastern region of Bihar and serve as a catalyst of development inclusive of all stakeholders in the nation.
            </span>
          </li>
          <li className="flex items-start gap-3">
            <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
            <span>
              To raise a generation of empathic engineers who proactively work toward making human society ecologically sustainable.
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}

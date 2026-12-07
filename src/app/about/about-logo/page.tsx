import type { Metadata } from "next";
import Image from "next/image";
import { Sparkles, BookOpen, Flame, Atom, Cog } from "lucide-react";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  path: "/about/about-logo",
  title: "About the College Logo",
  description: "History and symbolism of the official Government Engineering College Kishanganj emblem.",
});

export default function AboutLogoPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          About the College Emblem
        </h1>
        <p className="mt-1 text-xs font-medium uppercase tracking-widest text-primary">
          Symbolic Elements & Philosophical Meaning
        </p>
      </div>

      <div className="flex flex-col items-center gap-5 sm:gap-6 rounded-2xl border border-border bg-muted/10 p-4 sm:p-8 sm:flex-row sm:items-start">
        <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl border border-border bg-card p-3 shadow-md">
          <Image
            src="/logo.png"
            width={96}
            height={96}
            alt="Official Emblem of GEC Kishanganj"
            className="h-full w-full object-contain"
          />
        </div>

        <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
          <p>
            The{" "}
            <strong className="text-foreground">Government Engineering College Kishanganj</strong>{" "}
            logo was created in{" "}
            <span className="font-semibold text-foreground">September 2022</span>{" "}
            with creative assistance from college students and{" "}
            <strong className="text-foreground">Dr. Sandeep Agarwal</strong>, an
            Assistant Professor in the Department of Basic Sciences &amp;
            Humanities. It was approved by{" "}
            <strong className="text-foreground">Dr. Neeraj Kumar</strong>,
            Principal. The design incorporates the college&apos;s vision and
            mission.
          </p>
          <p>
            The logo features an <strong className="text-foreground">open book</strong> that stands for book knowledge, which is imparted to students by teachers represented by the{" "}
            <strong className="text-foreground">traditional Indian oil lamp</strong>.
          </p>
          <p>
            The glowing lamp further brightens the student’s understanding of even the tiniest subject in science—the classical atomic description of the atom—for the growth of mankind with the technological advancement in the field of engineering, which is symbolized by the <strong className="text-foreground">gear on the exterior</strong>.
          </p>
        </div>
      </div>

      {/* Breakdown Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 pt-2">
        <div className="rounded-xl border border-border bg-card p-4">
          <BookOpen className="h-5 w-5 text-primary" />
          <h4 className="mt-2 text-xs font-bold text-foreground">The Open Book</h4>
          <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
            Represents formal knowledge, academic rigor, and wisdom.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <Flame className="h-5 w-5 text-amber-500" />
          <h4 className="mt-2 text-xs font-bold text-foreground">The Oil Lamp</h4>
          <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
            Symbolizes enlightened pedagogy and traditional teacher-student guidance.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <Atom className="h-5 w-5 text-blue-500" />
          <h4 className="mt-2 text-xs font-bold text-foreground">Atomic Orbital</h4>
          <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
            Reflects foundational science and deep exploration of nature.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-4">
          <Cog className="h-5 w-5 text-emerald-500" />
          <h4 className="mt-2 text-xs font-bold text-foreground">Exterior Gear</h4>
          <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
            Signifies mechanical progress and industrial application.
          </p>
        </div>
      </div>
    </div>
  );
}

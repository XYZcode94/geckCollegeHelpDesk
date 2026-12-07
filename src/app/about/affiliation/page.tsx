import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  path: "/about/affiliation",
  title: "Affiliation & Approved Intake",
  description: "Published AICTE approval, Bihar Engineering University affiliation, and programme intake information for GEC Kishanganj.",
});

const INTAKE_DATA = [
  { sl: 1, branch: "Civil Engineering", year: 2019, intake: 60 },
  { sl: 2, branch: "Mechanical Engineering", year: 2019, intake: 60 },
  { sl: 3, branch: "Electrical Engineering", year: 2019, intake: 60 },
  { sl: 4, branch: "Electronics & Communication Engineering", year: 2019, intake: 60 },
  { sl: 5, branch: "Computer Science & Engineering", year: 2019, intake: 60 },
  { sl: 6, branch: "Computer Science & Engineering (AI & Machine Learning)", year: 2022, intake: 60 },
];

export default function AffiliationPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Affiliation & Approved Intake
        </h1>
        <p className="mt-1 text-xs font-medium uppercase tracking-widest text-primary">
          AICTE, New Delhi &amp; BEU, Patna
        </p>
      </div>

      <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 sm:p-5 text-sm leading-relaxed text-muted-foreground">
        <div className="flex items-center gap-2 text-foreground font-semibold">
          <ShieldCheck className="h-4 w-4 text-primary" />
          <span>Accreditation &amp; University Affiliation</span>
        </div>
        <p className="mt-2">
          GEC Kishanganj is approved by the{" "}
          <strong className="text-foreground">
            All India Council for Technical Education (AICTE), New Delhi
          </strong>{" "}
          and affiliated with the{" "}
          <strong className="text-foreground">
            Bihar Engineering University (BEU), Patna
          </strong>.
        </p>
      </div>

      <div>
        <h2 className="font-serif text-lg font-bold text-foreground">
          Approved Intake Capacity by AICTE
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Annual B.Tech intake across the six four-year engineering programs.
        </p>
      </div>

      {/* Mobile Branch Intake Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:hidden">
        {INTAKE_DATA.map((item) => (
          <article
            key={item.sl}
            className="rounded-xl border border-border bg-card p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-primary">
                #{item.sl} · Est. {item.year}
              </span>
              <span className="rounded-md bg-primary/10 px-2.5 py-0.5 font-mono text-xs font-bold text-primary">
                {item.intake} seats
              </span>
            </div>
            <h3 className="text-sm font-semibold text-foreground leading-snug">
              {item.branch}
            </h3>
          </article>
        ))}
      </div>

      {/* Desktop Intake Table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full min-w-[560px] text-left text-xs sm:text-sm">
          <thead className="border-b border-border bg-muted/40 font-serif text-[11px] uppercase tracking-wider text-muted-foreground">
            <tr>
              <th className="py-3 px-4 sm:px-6">Sl. No.</th>
              <th className="py-3 px-4 sm:px-6">Degree Branch Name</th>
              <th className="py-3 px-4 sm:px-6">Starting Year</th>
              <th className="py-3 px-4 text-right sm:px-6">Intake Capacity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {INTAKE_DATA.map((item) => (
              <tr key={item.sl} className="transition-colors hover:bg-muted/30">
                <td className="py-3.5 px-4 font-mono font-bold text-primary sm:px-6">
                  {item.sl}
                </td>
                <td className="py-3.5 px-4 font-semibold text-foreground sm:px-6">
                  {item.branch}
                </td>
                <td className="py-3.5 px-4 font-mono text-muted-foreground sm:px-6">
                  {item.year}
                </td>
                <td className="py-3.5 px-4 font-mono font-bold text-right text-foreground sm:px-6">
                  {item.intake} seats
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { Building2, MapPin } from "lucide-react";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  path: "/about/history",
  title: "College History & Institutional Genesis",
  description: "History of Government Engineering College Kishanganj, its establishment under the Saat Nishchaya Scheme, and its Bihar Engineering University affiliation.",
});

export default function HistoryPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          History & Institutional Genesis
        </h1>
        <p className="mt-1 text-xs font-medium uppercase tracking-widest text-primary">
          Department of Science, Technology and Technical Education, Government of Bihar
        </p>
      </div>

      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Government Engineering College Kishanganj operates under the{" "}
          <strong className="text-foreground">
            Department of Science, Technology and Technical Education
          </strong>{" "}
          and is affiliated with{" "}
          <strong className="text-foreground">
            Bihar Engineering University (BEU), Patna
          </strong>. The Government of Bihar established the college under the{" "}
          <span className="font-semibold text-primary">“Saat Nishchaya Scheme”</span>{" "}
          to expand access to higher technical education and develop engineering talent in the state.
        </p>

        <p>
          The permanent campus is located in{" "}
          <strong className="text-foreground">Mahesh Bathana, Kishanganj</strong>.
          The college offers B.Tech programs in Civil Engineering, Electrical
          Engineering, Electronics &amp; Communication Engineering, Mechanical
          Engineering, Computer Science &amp; Engineering, and Computer Science
          &amp; Engineering (AI &amp; Machine Learning). The Department of Basic
          Sciences &amp; Humanities supports these programs with foundational
          coursework.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
        <div className="rounded-xl border border-border bg-muted/20 p-4">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-4 w-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Approved Intake
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Each of the six undergraduate engineering branches has an approved
            intake of 60 seats per year. The Department of Basic Sciences &amp;
            Humanities supports these programs and has no separate B.Tech intake.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-muted/20 p-4">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Permanent Campus
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            The institute&apos;s permanent campus is located in Mahesh Bathana, Kishanganj, Bihar.
          </p>
        </div>
      </div>
    </div>
  );
}

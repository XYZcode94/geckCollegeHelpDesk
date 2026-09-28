import type { Metadata } from "next";
import { Building2, Compass, MapPin } from "lucide-react";

export const metadata: Metadata = {
  title: "History & Genesis | GEC Kishanganj",
  description: "Genesis and background of Government Engineering College Kishanganj under Saat Nishchaya Scheme.",
};

export default function HistoryPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          History & Institutional Genesis
        </h1>
        <p className="mt-1 text-xs font-medium uppercase tracking-widest text-primary">
          Dept. of Science, Technology & Technical Education, Govt. of Bihar
        </p>
      </div>

      <div className="space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Government Engineering College Kishanganj is working under the{" "}
          <strong className="text-foreground">
            Department of Science, Technology & Technical Education
          </strong>{" "}
          and is affiliated with{" "}
          <strong className="text-foreground">
            Bihar Engineering University (BEU), Patna
          </strong>. It was established by the Government of Bihar under the flagship{" "}
          <span className="font-semibold text-primary">“Saat Nishchaya Scheme”</span> with the primary motive of facilitating the contribution of youth towards economic and social betterment through the expansion of higher technical education and strengthening the supply side of skilled engineers in the state.
        </p>

        <p>
          The permanent institute campus is located at{" "}
          <strong className="text-foreground">Mahesh Bathana (Kishanganj)</strong>, situated gracefully on the banks of the sacred river Mahananda. The college provides undergraduate programs in Civil Engineering, Electrical Engineering, Electronics and Communication Engineering, Mechanical Engineering, Basic Sciences and Humanities, Computer Science & Engineering, and Computer Science & Engineering with specialization in Artificial Intelligence and Machine Learning.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
        <div className="rounded-xl border border-border bg-muted/20 p-4">
          <div className="flex items-center gap-2.5">
            <Building2 className="h-4 w-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Intake & Recognition
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Each branch has an approved intake capacity of 60 seats, authorized by AICTE, New Delhi and the Department of Science and Technology, Government of Bihar.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-muted/20 p-4">
          <div className="flex items-center gap-2.5">
            <MapPin className="h-4 w-4 text-primary" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
              Strategic Border Location
            </h3>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Situated in the foothills of the Himalayas, Kishanganj is a unique border district adjacent to four international borders and neighboring states.
          </p>
        </div>
      </div>
    </div>
  );
}

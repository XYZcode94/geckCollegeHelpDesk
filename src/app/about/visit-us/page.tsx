import type { Metadata } from "next";
import { MapPin, Navigation, Clock, Loader2 } from "lucide-react";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  path: "/about/visit-us",
  title: "Visit Government Engineering College Kishanganj",
  description: "Campus address and travel information for the GEC Kishanganj campus at Mahesh Bathana, Kishanganj, Bihar.",
});

export default function VisitUsPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Visit Us
        </h1>
        <p className="mt-1 text-xs font-medium uppercase tracking-widest text-primary">
          Campus Location & Regional Transit
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-sm text-foreground">Permanent Campus Address</h3>
            <p className="text-xs text-muted-foreground mt-1">
              Government Engineering College Kishanganj, Mahesh Bathana, District: Kishanganj, Bihar — 855107. (Situated on the banks of river Mahananda).
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/10 p-6 sm:p-10 text-center">
        <Loader2 className="h-7 w-7 animate-spin text-primary" />
        <h3 className="mt-3 font-serif text-sm font-bold text-foreground">
          Transit Route Map & Schedule
        </h3>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          Wait a little, our crawlers are fetching correct contents for this page!!
        </p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import { Loader2, FileSpreadsheet } from "lucide-react";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  path: "/about/allotment-surrender",
  title: "Allotment & Surrender Report",
  description: "BCECEB counselling allotment and surrendered-seat information published by GEC Kishanganj.",
  robots: { index: false, follow: true },
});

export default function AllotmentSurrenderPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Allotment and Surrender Report
        </h1>
        <p className="mt-1 text-xs font-medium uppercase tracking-widest text-primary">
          BCECEB Admission Seat Matrix
        </p>
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/10 p-6 sm:p-12 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <h3 className="mt-4 font-serif text-base font-bold text-foreground">
          Synchronizing Admission Records
        </h3>
        <p className="mt-1 max-w-sm text-xs text-muted-foreground">
          Wait a little, our crawlers are fetching correct contents for this page!!
        </p>
      </div>
    </div>
  );
}

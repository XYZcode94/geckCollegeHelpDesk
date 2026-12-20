import BackToHome from "@/components/navigation/BackToHome";
import SportsSocietyClient from "@/components/campus/SportsSocietyClient";
import { SPORTS_SOCIETY_DEFAULTS } from "@/data/sportsSocietyDefaults";
import { getSportsSocietyContent } from "@/lib/sports-society-db";
import { Award, Trophy } from "lucide-react";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  path: "/campus/sports-society",
  title: "Sports Society & Varsity Teams",
  description:
    "Learn about the four-house sports society, varsity teams, sports activities, and published campus athletics information at GEC Kishanganj.",
});

export default async function SportsSocietyPage() {
  let content = SPORTS_SOCIETY_DEFAULTS;
  try {
    content = (await getSportsSocietyContent()) || SPORTS_SOCIETY_DEFAULTS;
  } catch (error) {
    console.error("Sports society database fetch failed, using existing page content:", error);
  }

  return (
    <div className="min-h-screen bg-background pb-24 text-foreground transition-colors duration-300">
      <header className="border-b border-border bg-gradient-to-b from-muted/50 via-background to-background pb-8 pt-6">
        <div className="mx-auto max-w-7xl space-y-3 px-4 sm:px-6 lg:px-8">
          <BackToHome fallbackHref="/campus" currentPage="Four Houses & Varsity Sports" />
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="mb-1 flex items-center gap-2 text-xs font-bold text-primary">
                <Trophy className="h-3.5 w-3.5" />
                <span>{content.eyebrow}</span>
              </div>
              <h1 className="font-serif text-2xl font-extrabold tracking-tight sm:text-4xl">{content.title}</h1>
              <p className="mt-1 max-w-2xl text-xs text-muted-foreground sm:text-sm">{content.description}</p>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground shadow-xs">
              <Award className="h-4 w-4 text-primary" />
              <span>{content.championshipCupLabel}</span>
            </div>
          </div>
        </div>
      </header>
      <SportsSocietyClient content={content} />
    </div>
  );
}

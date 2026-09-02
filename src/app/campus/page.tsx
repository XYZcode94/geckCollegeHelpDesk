import React from "react";
import Link from "next/link";
import { campusFeaturesData } from "@/data/campusData";
import { BackToHome } from "@/components/navigation/BackToHome";
import { 
  Building, 
  Utensils, 
  Sparkles, 
  Users, 
  Cpu, 
  Music, 
  Trophy, 
  Code2,
  ArrowRight
} from "lucide-react";

export default function CampusPage() {
  const facilitySlugs = ["hostel", "mess"];
  const clubSlugs = ["eyantra-club", "music-cultural-club", "sports-club", "codex-club"];

  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    hostel: Building,
    mess: Utensils,
    "eyantra-club": Cpu,
    "music-cultural-club": Music,
    "sports-club": Trophy,
    "codex-club": Code2,
  };

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 transition-colors duration-300">
      
      {/* Header Banner */}
      <div className="border-b border-border bg-card/60 backdrop-blur-md py-10 transition-colors">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Standardized Breadcrumb Back Navigation */}
          <BackToHome currentPage="Campus Features & Clubs" />

          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-semibold text-primary">
              Life at Apex
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Campus Features & Clubs
            </h1>
            <p className="mt-3 text-base text-muted-foreground">
              Explore dedicated pages for residential hostels, mess facilities, and student organizations.
            </p>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 space-y-16">
        
        {/* Facilities Section */}
        <section id="facilities">
          <div className="flex items-center gap-2 mb-6">
            <Sparkles className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold text-foreground">Residential & Dining Infrastructure</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {facilitySlugs.map((slug) => {
              const item = campusFeaturesData[slug];
              const Icon = iconMap[slug] || Building;
              return (
                <div
                  key={slug}
                  id={slug}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm hover:border-primary/50 hover:shadow-md transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="rounded-full bg-muted border border-border px-3 py-1 text-xs font-semibold text-muted-foreground">
                        {item.category}
                      </span>
                    </div>

                    <h3 className="mt-4 text-xl font-bold text-foreground group-hover:text-primary transition-colors">{item.name}</h3>
                    <p className="mt-1 text-xs font-semibold text-primary">{item.tagline}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border flex items-center gap-3">
                    <Link
                      href={`/campus/${slug}`}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
                    >
                      <span>Explore Details</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Clubs Section */}
        <section id="clubs">
          <div className="flex items-center gap-2 mb-6">
            <Users className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-bold text-foreground">Active Student Clubs & Societies</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {clubSlugs.map((slug) => {
              const item = campusFeaturesData[slug];
              const Icon = iconMap[slug] || Users;
              return (
                <div
                  key={slug}
                  id={slug}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-sm hover:border-primary/50 hover:shadow-md transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <Icon className="h-6 w-6" />
                      </div>
                      <span className="rounded-full bg-muted border border-border px-3 py-1 text-xs font-semibold text-muted-foreground">
                        {item.category}
                      </span>
                    </div>

                    <h3 className="mt-4 text-xl font-bold text-foreground group-hover:text-primary transition-colors">{item.name}</h3>
                    <p className="mt-1 text-xs font-semibold text-primary">{item.tagline}</p>
                    <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-border">
                    <Link
                      href={`/campus/${slug}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold text-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
                    >
                      <span>View Club Activities & Team</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

      </div>
    </div>
  );
}
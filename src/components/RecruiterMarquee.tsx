"use client";

import React from "react";

const recruiters = [
  "Tata Consultancy Services",
  "Mac Auto India Pvt. Ltd.",
  "Statix Electric",
  "Jaya Hind",
  "Dhoot Transmission Pvt. Ltd.",
  "Ashok Leyland",
  "Q Spider",
  "Hiremi",
  "Intellipaat",
];

export default function RecruiterMarquee() {
  return (
    <section className="w-full bg-background py-12 sm:py-20 transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 mb-6 sm:mb-8">
        <p className="text-[11px] sm:text-sm font-mono font-bold uppercase tracking-[0.2em] sm:tracking-[0.25em] text-muted-foreground text-center">
          Placement Partners & Corporate Visitors
        </p>
      </div>

      {/* Masked viewport container */}
      <div className="group relative flex w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] select-none">
        
        {/* Track 1 */}
        <div className="animate-marquee-infinite group-hover:[animation-play-state:paused] items-center gap-8 sm:gap-20 pr-8 sm:pr-20 py-3">
          {recruiters.map((name, i) => (
            <div
              key={`track1-${i}`}
              className="flex items-center gap-8 sm:gap-20 shrink-0 whitespace-nowrap"
            >
              <span className="font-serif text-2xl sm:text-5xl font-extrabold tracking-tight text-muted-foreground/50 transition-colors hover:text-foreground cursor-default">
                {name}
              </span>
              <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-primary/50" />
            </div>
          ))}
        </div>

        {/* Track 2 (Exact Duplicate for 100% seamless continuity) */}
        <div 
          aria-hidden="true" 
          className="animate-marquee-infinite group-hover:[animation-play-state:paused] items-center gap-8 sm:gap-20 pr-8 sm:pr-20 py-3"
        >
          {recruiters.map((name, i) => (
            <div
              key={`track2-${i}`}
              className="flex items-center gap-8 sm:gap-20 shrink-0 whitespace-nowrap"
            >
              <span className="font-serif text-2xl sm:text-5xl font-extrabold tracking-tight text-muted-foreground/50 transition-colors hover:text-foreground cursor-default">
                {name}
              </span>
              <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-primary/50" />
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
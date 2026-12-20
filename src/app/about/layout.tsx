"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ABOUT_LINKS } from "@/lib/aboutLinks";
import BackToHome from "@/components/navigation/BackToHome";

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:py-8 sm:px-6 lg:px-8">
      <BackToHome className="mb-4" />
      {/* Mobile & Tablet Horizontal Navigation Strip (< lg) */}
      <div className="lg:hidden mb-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-serif text-sm font-bold tracking-tight text-foreground">
            About Us
          </h3>
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            Swipe sections →
          </span>
        </div>
        <nav
          aria-label="About section navigation"
          className="flex items-center gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0"
        >
          {ABOUT_LINKS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isActive
                    ? "border-primary bg-primary text-primary-foreground shadow-xs"
                    : "border-border bg-card text-foreground/80 hover:bg-accent/60 hover:text-primary"
                }`}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:gap-8 lg:grid-cols-12">
        {/* Desktop Left Institutional Navigation Card */}
        <aside className="hidden lg:block lg:col-span-4 xl:col-span-3">
          <div className="lg:sticky lg:top-24 overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-colors">
            {/* Header */}
            <div className="border-b border-border bg-muted/50 px-5 py-3.5">
              <h3 className="font-serif text-base font-bold tracking-tight text-foreground">
                About Us
              </h3>
            </div>

            {/* List */}
            <nav className="divide-y divide-border/60 text-xs sm:text-sm">
              {ABOUT_LINKS.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 px-4 py-3 font-semibold transition-all ${
                      isActive
                        ? "bg-primary text-primary-foreground shadow-xs pl-5"
                        : "text-foreground/80 hover:bg-accent/60 hover:text-primary hover:pl-5"
                    }`}
                  >
                    <span className="text-sm select-none opacity-70">»</span>
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Right Main Content Card */}
        <main className="lg:col-span-8 xl:col-span-9 min-w-0">
          <div className="rounded-xl border border-border bg-card p-4 sm:p-6 lg:p-8 shadow-xs lg:min-h-[520px] transition-colors">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ABOUT_LINKS } from "@/lib/aboutLinks";

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Institutional Navigation Card */}
        <aside className="lg:col-span-4 xl:col-span-3">
          <div className="sticky top-24 overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-colors">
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
        <main className="lg:col-span-8 xl:col-span-9">
          <div className="rounded-xl border border-border bg-card p-6 sm:p-8 shadow-xs min-h-[520px] transition-colors">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
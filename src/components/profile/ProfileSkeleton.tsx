import React from "react";
import { Skeleton } from "@/components/ui/Skeleton";

export function ProfileSkeleton() {
  return (
    <div className="min-h-screen bg-background pb-20 text-foreground animate-in fade-in duration-200">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 pt-6 space-y-5">
        {/* Top Nav Row */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Skeleton className="h-5 w-32 rounded-lg" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-9 w-28 rounded-xl" />
            <Skeleton className="h-9 w-24 rounded-xl" />
          </div>
        </div>

        {/* Hero Identity Card Skeleton */}
        <div className="rounded-3xl border border-border bg-card p-5 sm:p-7 shadow-sm space-y-6">
          <div className="flex flex-col min-[460px]:flex-row min-[460px]:items-center gap-4 sm:gap-5">
            <Skeleton className="h-20 w-20 sm:h-24 sm:w-24 rounded-full shrink-0" />
            <div className="space-y-2.5 min-w-0 flex-1">
              <Skeleton className="h-7 w-48 sm:w-64 rounded-lg" />
              <Skeleton className="h-3.5 w-40 sm:w-52 rounded-md" />
              <div className="flex flex-wrap gap-2 pt-0.5">
                <Skeleton className="h-5 w-20 rounded-full" />
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
            </div>
          </div>

          {/* 3-Cell Metadata Ribbon */}
          <div className="grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-muted/40 py-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex flex-col items-center gap-1.5 px-2">
                <Skeleton className="h-2.5 w-12 rounded" />
                <Skeleton className="h-4 w-16 sm:w-20 rounded" />
              </div>
            ))}
          </div>
        </div>

        {/* 4-Tab Segmented Switcher */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 rounded-2xl border border-border bg-muted/50 p-1.5">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-10 rounded-xl" />
          ))}
        </div>

        {/* Grouped Record Rows Card */}
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-72 rounded ml-1" />
          <div className="overflow-hidden rounded-3xl border border-border bg-card divide-y divide-border shadow-xs">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="flex items-center gap-3.5 px-4 sm:px-5 py-3.5">
                <Skeleton className="h-9 w-9 rounded-xl shrink-0" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Skeleton className="h-2.5 w-28 rounded" />
                  <div className="flex items-center gap-2">
                    <Skeleton className="h-4 w-44 sm:w-60 rounded" />
                    {i <= 2 ? <Skeleton className="h-4 w-16 rounded-full" /> : null}
                  </div>
                </div>
                <Skeleton className="h-9 w-9 rounded-full shrink-0" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { getCanGoBack, subscribeNavHistory } from "@/lib/navHistory";

interface BackToHomeProps {
  currentPage?: string;
  className?: string;
  fallbackHref?: string;
  forceHome?: boolean;
}

export const BackToHome: React.FC<BackToHomeProps> = ({
  currentPage,
  className = "",
  fallbackHref,
  forceHome = false,
}) => {
  const router = useRouter();
  const canGoBack = useSyncExternalStore(
    subscribeNavHistory,
    getCanGoBack,
    () => false
  );

  const showHistoryBack = !forceHome && canGoBack;
  const targetHref = fallbackHref || "/";
  const label = showHistoryBack ? "Back" : fallbackHref ? "Back" : "Back to Home";

  return (
    <nav
      aria-label="Breadcrumb navigation"
      className={`back-home inline-flex flex-wrap items-center gap-2 mb-5 sm:mb-6 ${className}`}
    >
      {showHistoryBack ? (
        <button
          type="button"
          onClick={() => router.back()}
          className="group inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-bold text-foreground shadow-[0_4px_12px_rgba(9,22,42,.06)] transition-all hover:-translate-y-px hover:border-primary/60 hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-primary transition-transform group-hover:-translate-x-0.5" />
          <span>{label}</span>
        </button>
      ) : (
        <Link
          href={targetHref}
          className="group inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-bold text-foreground shadow-[0_4px_12px_rgba(9,22,42,.06)] transition-all hover:-translate-y-px hover:border-primary/60 hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <ArrowLeft className="h-3.5 w-3.5 text-primary transition-transform group-hover:-translate-x-0.5" />
          <span>{label}</span>
        </Link>
      )}

      {currentPage && (
        <div className="flex items-center gap-1.5 text-xs min-w-0">
          <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60 shrink-0" />
          <span className="font-semibold text-muted-foreground truncate">{currentPage}</span>
        </div>
      )}
    </nav>
  );
};

export default BackToHome;

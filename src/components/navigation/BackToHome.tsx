import React from "react";
import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";

interface BackToHomeProps {
  currentPage?: string;
  className?: string;
}

export const BackToHome: React.FC<BackToHomeProps> = ({ currentPage, className = "" }) => {
  return (
    <nav aria-label="Breadcrumb navigation" className={`back-home inline-flex items-center gap-2.5 mb-6 ${className}`}>
      <Link
        href="/"
        className="group inline-flex min-h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-xs font-bold text-foreground shadow-[0_5px_14px_rgba(9,22,42,.07)] transition-all hover:-translate-y-px hover:border-primary hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
      >
        <ArrowLeft className="h-4 w-4 text-primary transition-transform group-hover:-translate-x-0.5" />
        <span>Back to Home</span>
      </Link>

      {currentPage && (
        <div className="flex items-center gap-1.5 text-xs">
          <ChevronRight className="h-3.5 w-3.5 text-primary" />
          <span className="font-semibold text-muted-foreground">{currentPage}</span>
        </div>
      )}
    </nav>
  );
};

export default BackToHome;

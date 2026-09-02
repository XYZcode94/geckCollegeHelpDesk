import React from "react";
import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";

interface BackToHomeProps {
  currentPage?: string;
  className?: string;
}

export const BackToHome: React.FC<BackToHomeProps> = ({ currentPage, className = "" }) => {
  return (
    <nav aria-label="Breadcrumb navigation" className={`inline-flex items-center gap-2 mb-6 ${className}`}>
      <Link
        href="/"
        className="group inline-flex items-center gap-1.5 rounded-lg border border-border/70 bg-card/60 px-3 py-1.5 text-xs font-semibold text-muted-foreground backdrop-blur-sm transition-all hover:border-primary/40 hover:bg-muted/60 hover:text-foreground active:scale-95"
      >
        <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5 text-primary" />
        <Home className="h-3 w-3" />
        <span>Back to Home</span>
      </Link>

      {currentPage && (
        <div className="flex items-center gap-1.5 text-xs">
          <span className="text-muted-foreground/50">/</span>
          <span className="font-medium text-muted-foreground">{currentPage}</span>
        </div>
      )}
    </nav>
  );
};

export default BackToHome;
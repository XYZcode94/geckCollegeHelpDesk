"use client";

import React, { useSyncExternalStore } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCanGoBack, subscribeNavHistory } from "@/lib/navHistory";

interface Props {
  departmentName?: string;
  fallbackHref?: string;
}

export default function GoBackLink({
  departmentName = "Department",
  fallbackHref = "/departments",
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnPath = searchParams.get("from");
  const canGoBack = useSyncExternalStore(
    subscribeNavHistory,
    getCanGoBack,
    () => false
  );

  const handleBack = () => {
    if (canGoBack) {
      router.back();
    } else if (returnPath && returnPath.startsWith("/") && !returnPath.startsWith("//")) {
      router.push(returnPath);
    } else {
      router.push(fallbackHref);
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="group inline-flex min-h-9 max-w-full items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-bold text-foreground shadow-[0_4px_12px_rgba(9,22,42,.06)] transition-all hover:-translate-y-px hover:border-primary/60 hover:bg-accent hover:text-primary cursor-pointer"
    >
      <ArrowLeft className="h-3.5 w-3.5 shrink-0 text-primary transition-transform group-hover:-translate-x-0.5" />
      <span className="truncate">{canGoBack ? "Back" : `Back to ${departmentName}`}</span>
    </button>
  );
}

"use client";

import React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface Props {
  departmentName?: string;
}

export default function GoBackLink({ departmentName = "Department" }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnPath = searchParams.get("from");

  const handleBack = () => {
    if (returnPath) {
      router.push(returnPath);
    } else {
      router.back();
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors cursor-pointer text-xs text-muted-foreground font-medium"
    >
      <ArrowLeft className="h-3.5 w-3.5" />
      <span>Back to {departmentName}</span>
    </button>
  );
}
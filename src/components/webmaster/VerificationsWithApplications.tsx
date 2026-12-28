"use client";

import React, { useState } from "react";
import { UserCheck, FilePlus2 } from "lucide-react";
import { AccountVerificationConsole } from "@/components/webmaster/AccountVerificationConsole";
import { ApplicationsReviewPanel } from "@/components/webmaster/ApplicationsReviewPanel";

export function VerificationsWithApplications() {
  const [mode, setMode] = useState<"applications" | "accounts">("applications");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
        <div className="inline-flex rounded-xl border border-border bg-muted/40 p-1 gap-1">
          <button
            type="button"
            onClick={() => setMode("applications")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              mode === "applications"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <FilePlus2 className="h-3.5 w-3.5 text-primary" />
            New Applications (Pending Review)
          </button>
          <button
            type="button"
            onClick={() => setMode("accounts")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
              mode === "accounts"
                ? "bg-card text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <UserCheck className="h-3.5 w-3.5 text-primary" />
            Existing Accounts
          </button>
        </div>
      </div>

      {mode === "applications" ? (
        <ApplicationsReviewPanel />
      ) : (
        <AccountVerificationConsole />
      )}
    </div>
  );
}

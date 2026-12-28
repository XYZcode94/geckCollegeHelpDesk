"use client";

import React from "react";
import { Flame, Leaf, Shield, Sparkles, X } from "lucide-react";

export type StudentHouseValue = "RED" | "BLUE" | "GREEN" | "YELLOW";

export const HOUSE_OPTIONS: {
  value: StudentHouseValue;
  label: string;
  dotClass: string;
  activeClass: string;
  iconClass: string;
  Icon: typeof Flame;
}[] = [
  {
    value: "RED",
    label: "Red House",
    dotClass: "bg-red-500",
    activeClass: "border-red-500 bg-red-500/10 text-red-700 dark:text-red-400 ring-1 ring-red-500/60",
    iconClass: "text-red-500",
    Icon: Flame,
  },
  {
    value: "BLUE",
    label: "Blue House",
    dotClass: "bg-blue-500",
    activeClass: "border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-400 ring-1 ring-blue-500/60",
    iconClass: "text-blue-500",
    Icon: Shield,
  },
  {
    value: "GREEN",
    label: "Green House",
    dotClass: "bg-emerald-500",
    activeClass: "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-500/60",
    iconClass: "text-emerald-500",
    Icon: Leaf,
  },
  {
    value: "YELLOW",
    label: "Yellow House",
    dotClass: "bg-amber-500",
    activeClass: "border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-400 ring-1 ring-amber-500/60",
    iconClass: "text-amber-500",
    Icon: Sparkles,
  },
];

export function formatHouseLabel(house?: string | null): string {
  const match = HOUSE_OPTIONS.find((h) => h.value === String(house || "").toUpperCase());
  return match ? match.label : "Not selected";
}

interface HouseSelectorProps {
  value?: string | null;
  onChange: (next: StudentHouseValue | null) => void;
  compact?: boolean;
}

export function HouseSelector({ value, onChange, compact = false }: HouseSelectorProps) {
  const normalized = String(value || "").toUpperCase();

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="text-xs font-bold text-foreground uppercase tracking-wider">
          Select Your House{" "}
          <span className="font-normal normal-case tracking-normal text-muted-foreground">
            (Optional)
          </span>
        </label>
        {normalized ? (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
          >
            <X className="h-3 w-3" />
            Clear selection
          </button>
        ) : (
          <span className="text-[11px] text-muted-foreground">
            For inter-college competitions
          </span>
        )}
      </div>

      <div className={`grid ${compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4"} gap-2.5`}>
        {HOUSE_OPTIONS.map((house) => {
          const isSelected = normalized === house.value;
          const Icon = house.Icon;
          return (
            <button
              key={house.value}
              type="button"
              onClick={() => onChange(isSelected ? null : house.value)}
              aria-pressed={isSelected}
              className={`flex items-center justify-center gap-2 min-h-11 px-3 py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer shadow-xs ${
                isSelected
                  ? house.activeClass
                  : "border-border bg-muted/20 text-foreground hover:bg-muted/40"
              }`}
            >
              <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${house.dotClass}`} />
              <Icon className={`h-3.5 w-3.5 shrink-0 ${house.iconClass}`} />
              <span className="truncate">{house.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

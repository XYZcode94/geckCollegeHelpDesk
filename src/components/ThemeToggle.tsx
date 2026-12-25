"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import {
  THEME_TRANSITION_DURATION_MS,
  runThemeTransition,
} from "@/lib/theme-transition";

interface AnimatedThemeTogglerProps {
  className?: string;
  duration?: number;
}

const emptySubscribe = () => () => {};

export function ThemeToggle({
  className = "",
  duration = THEME_TRANSITION_DURATION_MS,
}: AnimatedThemeTogglerProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [isTransitioning, setIsTransitioning] = React.useState(false);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const maskId = React.useId().replace(/:/g, "");

  const isDark = mounted && resolvedTheme === "dark";

  const toggleTheme = React.useCallback(() => {
    const nextTheme = isDark ? "light" : "dark";
    runThemeTransition({
      trigger: buttonRef.current,
      nextTheme,
      duration,
      applyTheme: (theme) => setTheme(theme),
      onStart: () => setIsTransitioning(true),
      onComplete: () => setIsTransitioning(false),
    });
  }, [duration, isDark, setTheme]);

  if (!mounted) {
    return (
      <div
        className={`h-9 w-9 rounded-full border border-border bg-card ${className}`}
        aria-hidden="true"
      />
    );
  }

  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={toggleTheme}
      disabled={isTransitioning}
      aria-label={label}
      title={label}
      aria-pressed={isDark}
      aria-busy={isTransitioning}
      className={`group relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs transition-[transform,color,border-color,background-color,box-shadow] duration-200 hover:border-primary/50 hover:bg-accent hover:text-primary hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-90 disabled:cursor-wait ${className}`}
    >
      {/* Animated Morphing Sun / Moon SVG */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={`h-[18px] w-[18px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isDark ? "rotate-[180deg] scale-95" : "rotate-0 scale-100"
        }`}
      >
        <mask id={`geck-theme-mask-${maskId}`}>
          <rect x="0" y="0" width="24" height="24" fill="white" />
          <circle
            cx={isDark ? "16" : "24"}
            cy={isDark ? "8" : "0"}
            r="6"
            fill="black"
            className="transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
        </mask>
        <circle
          cx="12"
          cy="12"
          r={isDark ? "7.5" : "4.5"}
          fill="currentColor"
          stroke="none"
          mask={`url(#geck-theme-mask-${maskId})`}
          className="transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        />
        <g
          className={`origin-center transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDark ? "scale-0 opacity-0 rotate-45" : "scale-100 opacity-100 rotate-0"
          }`}
        >
          <line x1="12" y1="2" x2="12" y2="4" />
          <line x1="12" y1="20" x2="12" y2="22" />
          <line x1="4.93" y1="4.93" x2="6.34" y2="6.34" />
          <line x1="17.66" y1="17.66" x2="19.07" y2="19.07" />
          <line x1="2" y1="12" x2="4" y2="12" />
          <line x1="20" y1="12" x2="22" y2="12" />
          <line x1="4.93" y1="19.07" x2="6.34" y2="17.66" />
          <line x1="17.66" y1="6.34" x2="19.07" y2="4.93" />
        </g>
      </svg>
    </button>
  );
}

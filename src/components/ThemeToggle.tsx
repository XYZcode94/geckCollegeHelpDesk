"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { useTheme } from "next-themes";

interface AnimatedThemeTogglerProps {
  className?: string;
  duration?: number;
}

const emptySubscribe = () => () => {};

export function ThemeToggle({
  className = "",
  duration = 450,
}: AnimatedThemeTogglerProps) {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const maskId = React.useId().replace(/:/g, "");

  const isDark = mounted && resolvedTheme === "dark";

  const toggleTheme = React.useCallback(async () => {
    const button = buttonRef.current;
    const nextTheme = isDark ? "light" : "dark";

    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => {
        ready: Promise<void>;
      };
    };

    if (
      !button ||
      typeof doc.startViewTransition !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setTheme(nextTheme);
      return;
    }

    const { top, left, width, height } = button.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const right = window.innerWidth - left;
    const bottom = window.innerHeight - top;
    const maxRadius = Math.hypot(Math.max(left, right), Math.max(top, bottom));

    const transition = doc.startViewTransition(() => {
      flushSync(() => {
        setTheme(nextTheme);
      });
    });

    try {
      await transition.ready;
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    } catch {
      // Fallback safely if view transition is interrupted
    }
  }, [duration, isDark, setTheme]);

  if (!mounted) {
    return (
      <div
        className={`h-9 w-9 rounded-full border border-border bg-card ${className}`}
        aria-hidden="true"
      />
    );
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      className={`group relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-foreground shadow-xs transition-all duration-200 hover:border-primary/50 hover:bg-accent hover:text-primary active:scale-95 cursor-pointer ${className}`}
    >
      {/* Animated Spin Sun / Moon SVG */}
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
          isDark ? "rotate-[180deg]" : "rotate-0"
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

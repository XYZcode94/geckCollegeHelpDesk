"use client";

import { flushSync } from "react-dom";

export type ResolvedTheme = "light" | "dark";

export const THEME_TRANSITION_DURATION_MS = 750;
export const THEME_TRANSITION_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

const FALLBACK_SURFACE_COLORS: Record<ResolvedTheme, string> = {
  light: "#f3eee3",
  dark: "#111111",
};

type ViewTransitionLike = {
  ready: Promise<void>;
  finished: Promise<void>;
};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike;
};

let isTransitionActive = false;

export interface ThemeRevealGeometry {
  x: number;
  y: number;
  maxRadius: number;
}

/**
 * Computes the exact center coordinates of the trigger element and the
 * minimum radius required to cover all four corners of the viewport.
 */
export function computeThemeRevealGeometry(
  trigger: HTMLElement | null,
  viewportWidth: number,
  viewportHeight: number
): ThemeRevealGeometry {
  const rect = trigger?.getBoundingClientRect();
  const x = rect ? rect.left + rect.width / 2 : viewportWidth / 2;
  const y = rect ? rect.top + rect.height / 2 : viewportHeight / 2;

  const furthestX = Math.max(x, viewportWidth - x);
  const furthestY = Math.max(y, viewportHeight - y);
  // +2px margin guarantees sub-pixel and browser-zoom edge coverage
  const maxRadius = Math.ceil(Math.hypot(furthestX, furthestY)) + 2;

  return { x, y, maxRadius };
}

function getViewportSize(): { width: number; height: number } {
  const visualWidth = window.visualViewport?.width ?? 0;
  const visualHeight = window.visualViewport?.height ?? 0;
  return {
    width: Math.max(window.innerWidth, document.documentElement.clientWidth, visualWidth),
    height: Math.max(window.innerHeight, document.documentElement.clientHeight, visualHeight),
  };
}

function syncRootThemeAttributes(theme: ResolvedTheme): void {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
}

function clearTransitionState(root: HTMLElement): void {
  root.classList.remove("theme-transitioning");
  root.style.removeProperty("--theme-x");
  root.style.removeProperty("--theme-y");
  root.style.removeProperty("--theme-max-radius");
  root.style.removeProperty("--theme-transition-duration");
  root.style.removeProperty("--theme-transition-easing");
  isTransitionActive = false;
}

function runFallbackCircleReveal(
  root: HTMLElement,
  geometry: ThemeRevealGeometry,
  nextTheme: ResolvedTheme,
  duration: number,
  applyTheme: (theme: ResolvedTheme) => void,
  onComplete?: () => void
): void {
  const overlay = document.createElement("div");
  overlay.setAttribute("aria-hidden", "true");
  overlay.setAttribute("data-theme-fallback-overlay", "true");
  overlay.style.position = "fixed";
  overlay.style.inset = "0";
  overlay.style.zIndex = "2147483647";
  overlay.style.pointerEvents = "none";
  overlay.style.backgroundColor = FALLBACK_SURFACE_COLORS[nextTheme];
  overlay.style.willChange = "clip-path, opacity";
  overlay.style.clipPath = `circle(0px at ${geometry.x}px ${geometry.y}px)`;
  document.body.appendChild(overlay);

  const cleanup = () => {
    overlay.remove();
    clearTransitionState(root);
    onComplete?.();
  };

  if (typeof overlay.animate !== "function") {
    syncRootThemeAttributes(nextTheme);
    applyTheme(nextTheme);
    cleanup();
    return;
  }

  const expandAnimation = overlay.animate(
    [
      { clipPath: `circle(0px at ${geometry.x}px ${geometry.y}px)` },
      { clipPath: `circle(${geometry.maxRadius}px at ${geometry.x}px ${geometry.y}px)` },
    ],
    {
      duration,
      easing: THEME_TRANSITION_EASING,
      fill: "forwards",
    }
  );

  expandAnimation.finished
    .then(() => {
      syncRootThemeAttributes(nextTheme);
      applyTheme(nextTheme);
      const fadeAnimation = overlay.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 160,
        easing: "ease-out",
        fill: "forwards",
      });
      return fadeAnimation.finished.catch(() => undefined);
    })
    .catch(() => {
      syncRootThemeAttributes(nextTheme);
      applyTheme(nextTheme);
    })
    .finally(cleanup);
}

/**
 * Triggers a global circular reveal theme transition originating from the
 * exact center of `trigger`. Guards against rapid overlapping clicks,
 * respects `prefers-reduced-motion`, suppresses competing per-element CSS
 * transitions during the snapshot capture, and provides a CSS clip-path
 * fallback for browsers without the View Transition API.
 */
export function runThemeTransition(options: {
  trigger: HTMLElement | null;
  nextTheme: ResolvedTheme;
  applyTheme: (theme: ResolvedTheme) => void;
  duration?: number;
  onStart?: () => void;
  onComplete?: () => void;
}): boolean {
  const {
    trigger,
    nextTheme,
    applyTheme,
    duration = THEME_TRANSITION_DURATION_MS,
    onStart,
    onComplete,
  } = options;

  if (typeof window === "undefined" || isTransitionActive) {
    return false;
  }

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion) {
    syncRootThemeAttributes(nextTheme);
    applyTheme(nextTheme);
    return true;
  }

  isTransitionActive = true;
  onStart?.();

  const { width, height } = getViewportSize();
  const geometry = computeThemeRevealGeometry(trigger, width, height);

  root.style.setProperty("--theme-x", `${geometry.x}px`);
  root.style.setProperty("--theme-y", `${geometry.y}px`);
  root.style.setProperty("--theme-max-radius", `${geometry.maxRadius}px`);
  root.style.setProperty("--theme-transition-duration", `${duration}ms`);
  root.style.setProperty("--theme-transition-easing", THEME_TRANSITION_EASING);
  root.classList.add("theme-transitioning");

  const doc = document as DocumentWithViewTransition;

  if (typeof doc.startViewTransition !== "function") {
    runFallbackCircleReveal(root, geometry, nextTheme, duration, applyTheme, onComplete);
    return true;
  }

  try {
    const transition = doc.startViewTransition(() => {
      // Flip root attributes synchronously before React flushes so the
      // browser snapshots the crisp final theme with zero mid-fade flicker.
      syncRootThemeAttributes(nextTheme);
      flushSync(() => {
        applyTheme(nextTheme);
      });
    });

    transition.finished
      .catch(() => undefined)
      .finally(() => {
        clearTransitionState(root);
        onComplete?.();
      });

    return true;
  } catch {
    runFallbackCircleReveal(root, geometry, nextTheme, duration, applyTheme, onComplete);
    return true;
  }
}

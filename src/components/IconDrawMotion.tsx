"use client";

import { useEffect } from "react";

const GEOMETRY_SELECTOR = "path, circle, rect, line, polyline, polygon, ellipse";
const INTERACTIVE_SELECTOR = [
  "a",
  "button",
  "[role='button']",
  "[role='tab']",
  "[role='menuitem']",
  "[role='option']",
  "summary",
  "[data-animated-icon]",
  "[data-icon-draw-trigger]",
].join(", ");

const SKIP_CONTAINER_SELECTOR = "#intro-overlay, #emblem-stage, [data-no-icon-draw]";
const DRAW_DURATION_MS = 1150;
const STAGGER_MS = 70;
const MAX_STAGGER_MS = 280;

/**
 * Returns true if the SVG is a stroke-based icon (e.g. Lucide icons or opt-in
 * custom stroke SVGs) and NOT a filled icon, logo, or masked artwork.
 */
function isStrokeDrawableSvg(svg: SVGSVGElement): boolean {
  if (svg.closest(SKIP_CONTAINER_SELECTOR)) return false;

  const isLucide = svg.classList.contains("lucide");
  const isOptIn = svg.hasAttribute("data-icon-draw");
  if (!isLucide && !isOptIn) return false;

  const fillAttr = (svg.getAttribute("fill") || "").trim().toLowerCase();
  if (fillAttr && fillAttr !== "none") return false;
  if (svg.classList.contains("fill-current")) return false;

  const strokeAttr = (svg.getAttribute("stroke") || "").trim().toLowerCase();
  if (strokeAttr === "none" && !isOptIn) return false;

  return true;
}

/**
 * Measures an SVG primitive's real path length with a safe fallback for
 * elements whose geometry length API throws or returns 0.
 */
function measureLength(el: SVGGeometryElement, cache: WeakMap<SVGGeometryElement, number>): number {
  const cached = cache.get(el);
  if (cached !== undefined) return cached;

  let length = 0;
  try {
    if (typeof el.getTotalLength === "function") {
      length = el.getTotalLength();
    }
  } catch {
    length = 0;
  }

  if (!Number.isFinite(length) || length <= 0) {
    length = 64;
  }

  // Small pad prevents sub-pixel stroke gaps on round linecaps at dashoffset = len
  const padded = Math.ceil(length) + 1;
  cache.set(el, padded);
  return padded;
}

/**
 * Global, lightweight SVG stroke-drawing hover & keyboard-focus controller.
 *
 * - Preserves original icon appearance at rest (no resting dasharray changes).
 * - On hover (mouse/pen) or keyboard :focus-visible on any interactive element
 *   (links, buttons, sidebar/dashboard nav, header actions, menus, cards),
 *   replays a smooth 700ms stroke-dasharray / stroke-dashoffset redraw using
 *   cubic-bezier(0.22, 1, 0.36, 1).
 * - Skips filled icons, logos, intro SVGs, touch taps, and prefers-reduced-motion.
 */
export default function IconDrawMotion() {
  useEffect(() => {
    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotionQuery.matches) return;

    const lengthCache = new WeakMap<SVGGeometryElement, number>();
    const activeTimers = new WeakMap<SVGSVGElement, number>();
    const lastTrigger = new WeakMap<SVGSVGElement, number>();

    const triggerIconDraw = (svg: SVGSVGElement) => {
      if (reducedMotionQuery.matches) return;
      if (!isStrokeDrawableSvg(svg)) return;

      const now = performance.now();
      const prev = lastTrigger.get(svg) || 0;
      // Guard against duplicate enter/focus events firing within the same tick
      if (now - prev < 80) return;
      lastTrigger.set(svg, now);

      const shapes = Array.from(svg.querySelectorAll<SVGGeometryElement>(GEOMETRY_SELECTOR)).filter(
        (shape) => {
          const shapeFill = (shape.getAttribute("fill") || "").trim().toLowerCase();
          const shapeStroke = (shape.getAttribute("stroke") || "").trim().toLowerCase();
          if (shapeStroke === "none") return false;
          // Skip solid dot/filled-only shapes inside otherwise stroked icons
          if (shapeFill && shapeFill !== "none" && !shapeStroke) return false;
          return true;
        }
      );

      if (shapes.length === 0) return;

      let maxEndDelay = 0;
      shapes.forEach((shape, idx) => {
        const len = measureLength(shape, lengthCache);
        const delay = Math.min(idx * STAGGER_MS, MAX_STAGGER_MS);
        if (delay > maxEndDelay) maxEndDelay = delay;
        shape.style.setProperty("--icon-len", `${len}px`);
        shape.style.setProperty("--icon-draw-delay", `${delay}ms`);
      });

      // Restart CSS keyframe cleanly on every new hover
      svg.classList.remove("is-icon-drawing");
      void svg.getBoundingClientRect();
      svg.classList.add("is-icon-drawing");

      const prevTimer = activeTimers.get(svg);
      if (prevTimer !== undefined) {
        window.clearTimeout(prevTimer);
      }

      const cleanupTimer = window.setTimeout(() => {
        svg.classList.remove("is-icon-drawing");
        activeTimers.delete(svg);
      }, DRAW_DURATION_MS + maxEndDelay + 60);

      activeTimers.set(svg, cleanupTimer);
    };

    const resolveTargetSvgs = (target: EventTarget | null): SVGSVGElement[] => {
      if (!(target instanceof Element)) return [];
      if (target.closest(SKIP_CONTAINER_SELECTOR)) return [];

      // Direct hover over a standalone interactive/filter icon (e.g. inside search box)
      if (target instanceof SVGSVGElement && isStrokeDrawableSvg(target)) {
        return [target];
      }

      // Only trigger from the matching interactive ancestor itself to avoid
      // re-triggering repeatedly when moving between child spans inside a button.
      if (!target.matches(INTERACTIVE_SELECTOR)) return [];

      return Array.from(target.querySelectorAll<SVGSVGElement>("svg.lucide, svg[data-icon-draw]")).filter(
        isStrokeDrawableSvg
      );
    };

    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const svgs = resolveTargetSvgs(event.target);
      svgs.forEach(triggerIconDraw);
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.matches(":focus-visible")) return;
      const svgs = resolveTargetSvgs(target);
      svgs.forEach(triggerIconDraw);
    };

    const onPointerLeave = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.matches(INTERACTIVE_SELECTOR)) return;

      const svgs = target.querySelectorAll<SVGSVGElement>("svg.is-icon-drawing");
      svgs.forEach((svg) => {
        const prevTimer = activeTimers.get(svg);
        if (prevTimer !== undefined) {
          window.clearTimeout(prevTimer);
          activeTimers.delete(svg);
        }
        svg.classList.remove("is-icon-drawing");
      });
    };

    document.addEventListener("pointerenter", onPointerEnter, true);
    document.addEventListener("pointerleave", onPointerLeave, true);
    document.addEventListener("focusin", onFocusIn, true);

    return () => {
      document.removeEventListener("pointerenter", onPointerEnter, true);
      document.removeEventListener("pointerleave", onPointerLeave, true);
      document.removeEventListener("focusin", onFocusIn, true);
    };
  }, []);

  return null;
}

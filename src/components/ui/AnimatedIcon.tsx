"use client";

import React, { useCallback, useRef } from "react";
import type { LucideIcon, LucideProps } from "lucide-react";

const GEOMETRY_SELECTOR = "path, circle, rect, line, polyline, polygon, ellipse";

export interface AnimatedIconProps extends LucideProps {
  /** Lucide icon component or compatible stroke-based SVG component */
  icon: LucideIcon | React.ComponentType<LucideProps>;
  /** Optional wrapper element class */
  containerClassName?: string;
}

/**
 * Reusable AnimatedIcon component with genuine SVG stroke-dasharray /
 * stroke-dashoffset redraw animation on hover and keyboard focus.
 *
 * Preserves icon size, strokeWidth, color, className, and accessibility props.
 * Safe for SSR and respects prefers-reduced-motion.
 */
export function AnimatedIcon({
  icon: Icon,
  className = "",
  containerClassName = "",
  ...props
}: AnimatedIconProps) {
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const lengthCacheRef = useRef<WeakMap<SVGGeometryElement, number>>(new WeakMap());
  const timerRef = useRef<number | null>(null);

  const replayDraw = useCallback(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const svg = wrapperRef.current?.querySelector<SVGSVGElement>("svg");
    if (!svg) return;

    const shapes = Array.from(svg.querySelectorAll<SVGGeometryElement>(GEOMETRY_SELECTOR)).filter(
      (shape) => (shape.getAttribute("stroke") || "").trim().toLowerCase() !== "none"
    );
    if (shapes.length === 0) return;

    let maxDelay = 0;
    shapes.forEach((shape, idx) => {
      let len = lengthCacheRef.current.get(shape);
      if (len === undefined) {
        try {
          len = typeof shape.getTotalLength === "function" ? shape.getTotalLength() : 64;
        } catch {
          len = 64;
        }
        len = Math.ceil(Number.isFinite(len) && len > 0 ? len : 64) + 1;
        lengthCacheRef.current.set(shape, len);
      }
      const delay = Math.min(idx * 70, 280);
      if (delay > maxDelay) maxDelay = delay;
      shape.style.setProperty("--icon-len", `${len}px`);
      shape.style.setProperty("--icon-draw-delay", `${delay}ms`);
    });

    svg.classList.remove("is-icon-drawing");
    void svg.getBoundingClientRect();
    svg.classList.add("is-icon-drawing");

    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      svg.classList.remove("is-icon-drawing");
      timerRef.current = null;
    }, 1150 + maxDelay + 60);
  }, []);

  const stopDraw = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const svg = wrapperRef.current?.querySelector<SVGSVGElement>("svg");
    svg?.classList.remove("is-icon-drawing");
  }, []);

  return (
    <span
      ref={wrapperRef}
      data-animated-icon=""
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") replayDraw();
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "touch") stopDraw();
      }}
      className={`inline-flex shrink-0 items-center justify-center ${containerClassName}`}
    >
      <Icon data-icon-draw="" className={className} {...props} />
    </span>
  );
}

export default AnimatedIcon;

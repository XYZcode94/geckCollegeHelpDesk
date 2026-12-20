"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";

const INTRO_SESSION_KEY = "geck_emblem_intro_seen";

function buildGearPath(cx: number, cy: number, outerR: number, innerR: number, teeth: number): string {
  let d = "";
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.18) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.52) / teeth) * Math.PI * 2;
    const a3 = ((i + 0.7) / teeth) * Math.PI * 2;
    const pt = (r: number, a: number) =>
      `${(cx + Math.cos(a) * r).toFixed(2)},${(cy + Math.sin(a) * r).toFixed(2)}`;
    d +=
      (i === 0 ? `M ${pt(innerR, a0)}` : ` L ${pt(innerR, a0)}`) +
      ` L ${pt(outerR, a1)} L ${pt(outerR, a2)} L ${pt(innerR, a3)}`;
  }
  return d + " Z";
}

function shouldSkipForViewport(): boolean {
  if (typeof window === "undefined") return true;
  // Skip on very small / short screens where the emblem wordmark cannot fit cleanly
  return window.innerWidth < 360 || window.innerHeight < 450;
}

/**
 * Exact 8-step GECK Emblem Intro Sequence:
 * a) Diya -> b) Flame -> c) Open Book -> d/e/f) 3 Orbital Paths + Orbiting Dots
 * -> g) Gold Name Ring -> h) Outer 32-tooth Blue Gear Ring
 * -> Morphs into the 'O' of GOVERNMENT -> Reveals ENGINEERING COLLEGE / KISHANGANJ
 * -> Expands SVG <mask> cutout revealing the real site & flies emblem to navbar logo.
 *
 * Responsive modes:
 * - Desktop / Tablet (>= 640px): Full 8-step choreography
 * - Mobile (360px–639px): Compact short version sized cleanly for portrait viewports
 * - Tiny screens (< 360px wide or < 450px tall): Skipped cleanly
 */
export default function EmblemIntro() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  const [replayCount, setReplayCount] = useState(0);

  const overlayRef = useRef<HTMLDivElement>(null);
  const emblemStageRef = useRef<HTMLDivElement>(null);
  const emblemMountRef = useRef<HTMLDivElement>(null);
  const maskHoleRef = useRef<SVGCircleElement>(null);
  const dot1Ref = useRef<SVGCircleElement>(null);
  const dot2Ref = useRef<SVGCircleElement>(null);
  const dot3Ref = useRef<SVGCircleElement>(null);

  const timersRef = useRef<number[]>([]);
  const animationsRef = useRef<Animation[]>([]);
  const rafRef = useRef<number | null>(null);
  const isFinishingRef = useRef(false);

  const gearPath = useMemo(() => buildGearPath(250, 250, 212, 190, 32), []);

  const clearTimersAndRaf = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const clearAllAnimations = useCallback(() => {
    clearTimersAndRaf();
    animationsRef.current.forEach((anim) => anim.cancel());
    animationsRef.current = [];
  }, [clearTimersAndRaf]);

  /**
   * Smoothly exits the intro WITHOUT cancelling active fill-forwards animations,
   * eliminating the micro-second end snap/flash.
   */
  const finishIntro = useCallback(
    (skipImmediately = false) => {
      if (isFinishingRef.current) return;
      isFinishingRef.current = true;

      // Stop scheduling any further phases, but keep maskAnim/dockAnim at their final frame
      clearTimersAndRaf();

      document.documentElement.classList.remove("geck-intro-boot");
      document.body.classList.remove("intro-active");
      document.body.classList.add("revealed");

      try {
        sessionStorage.setItem(INTRO_SESSION_KEY, "true");
      } catch {
        // Ignore storage errors
      }

      const overlay = overlayRef.current;
      const stage = emblemStageRef.current;
      const mount = emblemMountRef.current;

      if (skipImmediately) {
        if (stage) {
          stage.style.transition = "opacity 0.24s ease";
          stage.style.opacity = "0";
        }
        if (overlay) {
          overlay.style.transition = "opacity 0.28s ease";
          overlay.classList.add("is-complete");
        }
        const hideTimer = window.setTimeout(() => {
          clearAllAnimations();
          setVisible(false);
        }, 300);
        timersRef.current.push(hideTimer);
        return;
      }

      // Natural end: emblem is already docked over #nav-logo-target and mask is wide open.
      // Cross-fade out smoothly with zero snap back.
      if (mount) {
        mount.style.transition = "opacity 0.22s ease";
        mount.style.opacity = "0";
      }
      if (overlay) {
        overlay.classList.add("is-complete");
      }

      const hideTimer = window.setTimeout(() => {
        if (stage) stage.style.display = "none";
        clearAllAnimations();
        setVisible(false);
      }, 420);
      timersRef.current.push(hideTimer);
    },
    [clearAllAnimations, clearTimersAndRaf]
  );

  // Decide whether to play on initial homepage load
  useEffect(() => {
    if (pathname !== "/") {
      document.documentElement.classList.remove("geck-intro-boot");
      document.body.classList.add("revealed");
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || shouldSkipForViewport()) {
      document.documentElement.classList.remove("geck-intro-boot");
      document.body.classList.add("revealed");
      return;
    }

    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(INTRO_SESSION_KEY) === "true";
    } catch {
      alreadySeen = false;
    }

    if (alreadySeen) {
      document.documentElement.classList.remove("geck-intro-boot");
      document.body.classList.add("revealed");
      return;
    }

    const compact = window.innerWidth < 640;
    const frameId = window.requestAnimationFrame(() => {
      setIsCompact(compact);
      setVisible(true);
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [pathname]);

  // Listen for optional custom replay event: window.dispatchEvent(new Event("geck:replay-intro"))
  useEffect(() => {
    const handleReplay = () => {
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced || shouldSkipForViewport()) return;
      isFinishingRef.current = false;
      clearAllAnimations();
      setIsCompact(window.innerWidth < 640);
      setVisible(true);
      setReplayCount((c) => c + 1);
    };
    window.addEventListener("geck:replay-intro", handleReplay);
    return () => window.removeEventListener("geck:replay-intro", handleReplay);
  }, [clearAllAnimations]);

  // Run choreography when overlay is visible
  useEffect(() => {
    if (!visible) return;

    const overlay = overlayRef.current;
    const stage = emblemStageRef.current;
    const mount = emblemMountRef.current;
    const maskHole = maskHoleRef.current;
    if (!overlay || !stage || !mount || !maskHole) return;

    isFinishingRef.current = false;
    clearAllAnimations();

    // Mark seen for this session immediately so internal navigation never replays it
    try {
      sessionStorage.setItem(INTRO_SESSION_KEY, "true");
    } catch {
      // Ignore storage errors
    }

    // Remove the boot curtain right as our real overlay takes over (zero gap, zero flash)
    document.body.classList.remove("revealed");
    document.body.classList.add("intro-active");
    overlay.style.display = "block";
    overlay.style.transition = "";
    overlay.classList.remove("is-complete");
    stage.style.display = "flex";
    stage.style.opacity = "";
    stage.style.transition = "";
    stage.classList.remove("is-exiting", "is-morphing", "is-shift", "is-docking");
    mount.style.transform = "";
    mount.style.opacity = "";
    mount.style.transition = "";
    maskHole.setAttribute("r", "0");
    maskHole.style.transform = "";

    const bootClearFrame = window.requestAnimationFrame(() => {
      document.documentElement.classList.remove("geck-intro-boot");
    });

    // Reset orbiting dots
    [dot1Ref.current, dot2Ref.current, dot3Ref.current].forEach((dot) => {
      if (dot) dot.setAttribute("opacity", "0");
    });

    // Shortened timing on mobile compact mode so it feels snappy on phones
    const morphDelay = isCompact ? 5000 : 6400;
    const shiftDelay = isCompact ? 650 : 850;
    const dockDelay = isCompact ? 1500 : 2400;
    const dockDur = isCompact ? 700 : 850;
    const maskDur = isCompact ? 800 : 950;
    // Smooth 60fps requestAnimationFrame driver for the 3 orbiting dots
    const startTime = performance.now();
    const orbitSpecs = isCompact
      ? [
          { el: dot1Ref.current, beginMs: 2250, durMs: 3000, rx: 106, ry: 52 },
          { el: dot2Ref.current, beginMs: 3000, durMs: 3000, rx: 106, ry: 52 },
          { el: dot3Ref.current, beginMs: 3750, durMs: 3000, rx: 52, ry: 106 },
        ]
      : [
          { el: dot1Ref.current, beginMs: 2650, durMs: 3400, rx: 106, ry: 52 },
          { el: dot2Ref.current, beginMs: 3650, durMs: 3400, rx: 106, ry: 52 },
          { el: dot3Ref.current, beginMs: 4650, durMs: 3400, rx: 52, ry: 106 },
        ];

    const animateDots = (now: number) => {
      const elapsed = now - startTime;
      for (const spec of orbitSpecs) {
        if (!spec.el) continue;
        if (elapsed < spec.beginMs) {
          spec.el.setAttribute("opacity", "0");
          continue;
        }
        const sinceStart = elapsed - spec.beginMs;
        const opacity = Math.min(1, sinceStart / 200);
        const angle = -Math.PI / 2 + ((sinceStart % spec.durMs) / spec.durMs) * Math.PI * 2;
        const cx = 250 + Math.cos(angle) * spec.rx;
        const cy = 250 + Math.sin(angle) * spec.ry;
        spec.el.setAttribute("opacity", opacity.toFixed(2));
        spec.el.setAttribute("cx", cx.toFixed(2));
        spec.el.setAttribute("cy", cy.toFixed(2));
      }
      rafRef.current = window.requestAnimationFrame(animateDots);
    };
    rafRef.current = window.requestAnimationFrame(animateDots);

    // Step 1: After 8-step assembly finishes, morph logo into 'O' of GOVERNMENT
    const t1 = window.setTimeout(() => {
      stage.classList.add("is-morphing");

      // Step 2: Reveal 'ENGINEERING COLLEGE' on line 1, 'KISHANGANJ' on line 2
      const t2 = window.setTimeout(() => {
        stage.classList.add("is-shift");

        // Step 3: Expand cutout mask revealing real site & dock emblem to navbar
        const t3 = window.setTimeout(() => {
          maskHole.setAttribute("r", "185");
          stage.classList.add("is-docking");

          const navLogoTarget = document.getElementById("nav-logo-target");
          if (navLogoTarget && mount) {
            const fromRect = mount.getBoundingClientRect();
            const toRect = navLogoTarget.getBoundingClientRect();
            if (toRect.width > 0 && fromRect.width > 0) {
              const dx = toRect.left + toRect.width / 2 - (fromRect.left + fromRect.width / 2);
              const dy = toRect.top + toRect.height / 2 - (fromRect.top + fromRect.height / 2);
              const scale = (toRect.width * 0.85) / fromRect.width;

              const dockAnim = mount.animate(
                [
                  { transform: "translate3d(0, 0, 0) scale(1.06)", opacity: 1 },
                  { transform: `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`, opacity: 1 },
                ],
                {
                  duration: dockDur,
                  easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                  fill: "forwards",
                }
              );
              animationsRef.current.push(dockAnim);
            }
          }

          // Dynamic scale so mask always clears all corners on portrait phones, tablets, and ultrawides
          const maxDim = Math.max(window.innerWidth, window.innerHeight);
          const targetScale = Math.max(10, Math.ceil((maxDim / 120) * 1.4));

          const maskAnim = maskHole.animate(
            [{ transform: "scale(0.8)" }, { transform: `scale(${targetScale})` }],
            {
              duration: maskDur,
              easing: "cubic-bezier(0.85, 0, 0.15, 1)",
              fill: "forwards",
            }
          );
          animationsRef.current.push(maskAnim);

          const tReveal = window.setTimeout(() => {
            document.body.classList.add("revealed");
          }, 340);
          timersRef.current.push(tReveal);

          maskAnim.onfinish = () => {
            finishIntro(false);
          };
        }, dockDelay);
        timersRef.current.push(t3);
      }, shiftDelay);
      timersRef.current.push(t2);
    }, morphDelay);
    timersRef.current.push(t1);

    return () => {
      window.cancelAnimationFrame(bootClearFrame);
      clearAllAnimations();
      document.documentElement.classList.remove("geck-intro-boot");
      document.body.classList.remove("intro-active");
    };
  }, [visible, isCompact, replayCount, clearAllAnimations, finishIntro]);

  if (!visible) return null;

  return (
    <>
      {/* Full-screen SVG <mask> cutout overlay */}
      <div id="intro-overlay" ref={overlayRef} aria-hidden="true">
        <svg
          id="cutout-svg"
          className="block h-full w-full"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* White = opaque #050505 curtain, Black = transparent cutout revealing real site */}
            <mask id="geck-cutout-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="900">
              <rect x="-4000" y="-4000" width="9440" height="8900" fill="white" />
              <circle id="mask-hole" ref={maskHoleRef} cx="720" cy="450" r="0" fill="black" />
            </mask>
          </defs>
          <rect x="0" y="0" width="1440" height="900" fill="#050505" mask="url(#geck-cutout-mask)" />
        </svg>

        {/* Skip Intro button */}
        <button
          id="skip-btn"
          type="button"
          onClick={() => finishIntro(true)}
          className="fixed top-4 right-4 sm:top-5 sm:right-5 z-[96] cursor-pointer rounded-full border border-white/20 bg-[#050505]/80 px-3.5 py-1.5 sm:px-4 sm:py-2 font-mono text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-200 transition-colors hover:bg-white/10"
        >
          Skip Intro
        </button>
      </div>

      {/* Centerpiece GECK Emblem Stage (8-step assembly -> morphs into 'O' of GOVERNMENT) */}
      <div
        id="emblem-stage"
        ref={emblemStageRef}
        key={replayCount}
        className={isCompact ? "is-compact" : undefined}
        aria-hidden="true"
      >
        <div className="intro-brand-row">
          <span className="intro-gov-group">
            <span className="intro-letter-slot intro-letter-left">G</span>
            <div id="emblem-mount" ref={emblemMountRef}>
              <svg className="emblem-svg" viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <path id="geckIntroTopArc" d="M 88,250 A 162,162 0 1,1 412,250" />
                  <path id="geckIntroBottomArc" d="M 88,250 A 162,162 0 0,0 412,250" />
                </defs>

                {/* Step h: Outer 32-tooth blue gear ring settling cleanly behind everything */}
                <g className="anim-gear-ring">
                  <path d={gearPath} fill="#4f74b8" />
                  <circle cx="250" cy="250" r="191" fill="#4f74b8" />
                </g>

                {/* Step g: Gold circular name ring popping out from behind */}
                <g className="anim-name-ring">
                  <circle cx="250" cy="250" r="184" fill="#f3d37a" stroke="#1f2937" strokeWidth="1" />
                  <circle cx="250" cy="250" r="138" fill="#ffffff" stroke="#111111" strokeWidth="1" />
                  <text
                    fill="#050505"
                    stroke="#050505"
                    strokeWidth="1.1"
                    fontFamily="'Space Grotesk', system-ui, sans-serif"
                    fontSize="20.5"
                    fontWeight="700"
                    letterSpacing="0.06em"
                    dominantBaseline="central"
                  >
                    <textPath
                      href="#geckIntroTopArc"
                      startOffset="50%"
                      textAnchor="middle"
                      textLength="492"
                      lengthAdjust="spacingAndGlyphs"
                    >
                      GOVERNMENT ENGINEERING COLLEGE KISHANGANJ
                    </textPath>
                  </text>
                  <text
                    fill="#050505"
                    stroke="#050505"
                    strokeWidth="1.0"
                    fontFamily="'Space Grotesk', system-ui, sans-serif"
                    fontSize="20.5"
                    fontWeight="700"
                    letterSpacing="0.06em"
                    dominantBaseline="central"
                  >
                    <textPath
                      href="#geckIntroBottomArc"
                      startOffset="50%"
                      textAnchor="middle"
                      textLength="450"
                      lengthAdjust="spacingAndGlyphs"
                    >
                      • राजकीय अभियंत्रण महाविद्यालय किशनगंज •
                    </textPath>
                  </text>
                  <text
                    x="250"
                    y="372"
                    textAnchor="middle"
                    fill="#111111"
                    fontFamily="'Space Grotesk', system-ui, sans-serif"
                    fontSize="13.5"
                    fontWeight="900"
                    letterSpacing="1.2"
                    dominantBaseline="central"
                  >
                    2019
                  </text>
                </g>

                {/* Step d: Orbit 1 (10 o'clock to 5 o'clock) */}
                <g className="orbit-group orbit-1" transform="rotate(30 250 250)">
                  <ellipse
                    className="orbit-stroke"
                    cx="250"
                    cy="250"
                    rx="106"
                    ry="52"
                    fill="none"
                    stroke="#111111"
                    strokeWidth="7.5"
                  />
                  <circle ref={dot1Ref} cx="250" cy="198" r="9.5" fill="#111111" opacity="0" />
                </g>

                {/* Step e: Orbit 2 (2 o'clock to 8 o'clock) */}
                <g className="orbit-group orbit-2" transform="rotate(-30 250 250)">
                  <ellipse
                    className="orbit-stroke"
                    cx="250"
                    cy="250"
                    rx="106"
                    ry="52"
                    fill="none"
                    stroke="#111111"
                    strokeWidth="7.5"
                  />
                  <circle ref={dot2Ref} cx="250" cy="198" r="9.5" fill="#111111" opacity="0" />
                </g>

                {/* Step f: Orbit 3 (12 o'clock to 6 o'clock) */}
                <g className="orbit-group orbit-3">
                  <ellipse
                    className="orbit-stroke"
                    cx="250"
                    cy="250"
                    rx="52"
                    ry="106"
                    fill="none"
                    stroke="#111111"
                    strokeWidth="7.5"
                  />
                  <circle ref={dot3Ref} cx="250" cy="144" r="9.5" fill="#111111" opacity="0" />
                </g>

                {/* Step c: Open Book (orange & green pages + blue spine) */}
                <g transform="translate(250, 282) scale(0.84) translate(-250, -282)">
                  <g className="anim-book">
                    <path
                      d="M 250,308 Q 224,295 198,300 L 209,274 Q 232,278 250,308 Z"
                      fill="#15803d"
                      stroke="#111111"
                      strokeWidth="2"
                    />
                    <path
                      d="M 250,308 Q 276,295 302,300 L 291,274 Q 268,278 250,308 Z"
                      fill="#15803d"
                      stroke="#111111"
                      strokeWidth="2"
                    />
                    <path
                      d="M 250,306 Q 228,282 204,270 L 222,256 Q 238,270 250,306 Z"
                      fill="#ea580c"
                      stroke="#111111"
                      strokeWidth="2"
                    />
                    <path
                      d="M 250,306 Q 272,282 296,270 L 278,256 Q 262,270 250,306 Z"
                      fill="#ea580c"
                      stroke="#111111"
                      strokeWidth="2"
                    />
                    <path
                      d="M 210,310 Q 236,298 250,314 Q 264,298 290,310"
                      fill="none"
                      stroke="#1e3a8a"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                  </g>
                </g>

                {/* Step a: Diya (crescent-shaped blue bowl matching official logo) */}
                <g transform="translate(250, 250) scale(0.84) translate(-250, -250)">
                  <g className="anim-diya">
                    <path
                      d="M 192,231 C 216,246 234,249 250,231 C 266,249 284,246 308,231 C 298,262 276,271 250,271 C 224,271 202,262 192,231 Z"
                      fill="#1d4ed8"
                      stroke="#111111"
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                  </g>
                </g>

                {/* Step b: Flame */}
                <g transform="translate(250, 224) scale(0.88) translate(-250, -224)">
                  <g className="anim-flame">
                    <path
                      d="M 250,172 C 270,196 268,220 250,228 C 232,220 230,196 250,172 Z"
                      fill="#ea580c"
                    />
                    <path
                      d="M 250,186 C 262,202 260,218 250,224 C 240,218 238,202 250,186 Z"
                      fill="#ffffff"
                    />
                    <path
                      d="M 250,196 C 257,206 256,219 250,223 C 244,219 243,206 250,196 Z"
                      fill="#15803d"
                    />
                  </g>
                </g>
              </svg>
            </div>
            <span className="intro-letter-slot intro-letter-right">VERNMENT</span>
          </span>
          <span className="intro-line-1-tail">
            <span className="intro-word word-1" style={{ opacity: 1, transform: "none" }}>
              ENGINEERING
            </span>
            <span className="intro-word word-2" style={{ opacity: 1, transform: "none" }}>
              COLLEGE
            </span>
          </span>
        </div>
        <div className="intro-subtitle">
          <span className="intro-word word-3">KISHANGANJ</span>
        </div>
        <p className="intro-tagline font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.22em] sm:tracking-[0.26em] text-emerald-400/90">
          GEC KISHANGANJ &bull; EST. 2019
        </p>
      </div>
    </>
  );
}

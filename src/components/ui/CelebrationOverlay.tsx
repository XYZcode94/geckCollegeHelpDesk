"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { X } from "lucide-react";

export type CelebrationLevel = "small" | "meaningful" | "milestone";

export interface CelebrationInput {
  level: CelebrationLevel;
  title: string;
  message?: string;
  refCode?: string;
  actionLabel?: string;
  onAction?: () => void;
  durationMs?: number;
}

interface CelebrationContextValue {
  celebrate: (input: CelebrationInput) => void;
  dismiss: () => void;
}

const CelebrationContext = createContext<CelebrationContextValue | null>(null);

const CONFETTI_COLORS = ["#e9680b", "#10b981", "#2563eb", "#f59e0b", "#ec4899", "#8b5cf6"];

function SealCheckIcon({ size = 56 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="motion-safe:animate-in motion-safe:zoom-in-75 motion-safe:duration-300"
    >
      <path
        d="M12 1.75l2.18 1.54 2.66-.19 1.07 2.44 2.38 1.2-.22 2.66 1.54 2.18-1.54 2.18.22 2.66-2.38 1.2-1.07 2.44-2.66-.19L12 21.41l-2.18-1.54-2.66.19-1.07-2.44-2.38-1.2.22-2.66L2.39 11.58l1.54-2.18-.22-2.66 2.38-1.2 1.07-2.44 2.66.19L12 1.75z"
        fill="#10b981"
      />
      <path
        d="M8.4 11.9l2.4 2.4L15.8 9.2"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CelebrationProvider({ children }: { children: React.ReactNode }) {
  const [active, setActive] = useState<CelebrationInput | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastKeyRef = useRef("");
  const lastAtRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const dismiss = useCallback(() => {
    clearTimer();
    setActive(null);
  }, [clearTimer]);

  const celebrate = useCallback(
    (input: CelebrationInput) => {
      const key = `${input.level}|${input.title}|${input.message || ""}`;
      const now = Date.now();
      if (key === lastKeyRef.current && now - lastAtRef.current < 2000) return;
      lastKeyRef.current = key;
      lastAtRef.current = now;

      clearTimer();
      setActive(input);

      if (input.level !== "milestone") {
        const ms = input.durationMs ?? (input.level === "small" ? 2800 : 4000);
        timerRef.current = setTimeout(() => {
          setActive(null);
        }, ms);
      }
    },
    [clearTimer]
  );

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") dismiss();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, dismiss]);

  useEffect(() => clearTimer, [clearTimer]);

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: active?.level === "milestone" ? 28 : 14 }, (_, i) => ({
        id: i,
        left: `${(i / (active?.level === "milestone" ? 28 : 14)) * 100}%`,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        delay: `${(i % 7) * 0.08}s`,
        duration: `${1.8 + (i % 4) * 0.35}s`,
        rotate: (i % 2 === 0 ? 1 : -1) * (140 + (i % 5) * 40),
      })),
    [active?.level]
  );

  const value = useMemo(() => ({ celebrate, dismiss }), [celebrate, dismiss]);

  return (
    <CelebrationContext.Provider value={value}>
      {children}

      {active && active.level === "small" ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 right-4 left-4 sm:left-auto sm:max-w-sm z-[120] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2 motion-reduce:animate-none"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-card px-4 py-3 shadow-xl shadow-emerald-500/10">
            <SealCheckIcon size={26} />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-foreground truncate">{active.title}</p>
              {active.message ? (
                <p className="text-[11px] text-muted-foreground truncate">{active.message}</p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss"
              className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : null}

      {active && (active.level === "meaningful" || active.level === "milestone") ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-live="polite"
          aria-label={active.title}
          className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200 motion-reduce:animate-none"
          onClick={active.level === "meaningful" ? dismiss : undefined}
        >
          {/* Reduced-motion-safe falling confetti */}
          <style>{`
            @keyframes geck-confetti-fall {
              0% { transform: translateY(-20px) rotate(0deg); opacity: 1; }
              80% { opacity: 1; }
              100% { transform: translateY(72vh) rotate(320deg); opacity: 0; }
            }
          `}</style>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 overflow-hidden motion-reduce:hidden"
          >
            {confettiPieces.map((p) => (
              <span
                key={p.id}
                style={{
                  position: "absolute",
                  top: 0,
                  left: p.left,
                  width: 8,
                  height: p.id % 3 === 0 ? 8 : 5,
                  borderRadius: p.id % 3 === 0 ? 999 : 2,
                  backgroundColor: p.color,
                  animation: `geck-confetti-fall ${p.duration} ease-out ${p.delay} forwards`,
                }}
              />
            ))}
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-3xl border border-border bg-card p-6 sm:p-8 text-center shadow-2xl space-y-4 motion-safe:animate-in motion-safe:zoom-in-95 motion-safe:duration-250 motion-reduce:animate-none"
          >
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/12">
              <SealCheckIcon size={active.level === "milestone" ? 64 : 54} />
            </div>

            {active.level === "milestone" ? (
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                GEC Kishanganj
              </p>
            ) : null}

            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
              {active.title}
            </h2>

            {active.message ? (
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {active.message}
              </p>
            ) : null}

            {active.refCode ? (
              <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-4 py-1 font-mono text-xs font-bold text-primary">
                {active.refCode}
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => {
                const cb = active.onAction;
                dismiss();
                cb?.();
              }}
              className="mt-2 inline-flex w-full items-center justify-center rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground shadow-sm hover:opacity-90 transition cursor-pointer"
            >
              {active.actionLabel || (active.level === "milestone" ? "Continue" : "Got It")}
            </button>
          </div>
        </div>
      ) : null}
    </CelebrationContext.Provider>
  );
}

export function useCelebration(): CelebrationContextValue {
  const ctx = useContext(CelebrationContext);
  if (!ctx) {
    throw new Error("useCelebration must be used within a CelebrationProvider.");
  }
  return ctx;
}

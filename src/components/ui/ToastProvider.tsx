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
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  X,
} from "lucide-react";

export type ToastVariant = "success" | "error" | "warning" | "info" | "loading";

export interface ToastInput {
  id?: string;
  title?: string;
  message: string;
  variant?: ToastVariant;
  durationMs?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastItem extends Required<Pick<ToastInput, "id" | "message" | "variant">> {
  title?: string;
  durationMs: number;
  action?: ToastInput["action"];
}

interface ToastContextValue {
  show: (input: ToastInput) => string;
  success: (message: string, opts?: Omit<ToastInput, "message" | "variant">) => string;
  error: (message: string, opts?: Omit<ToastInput, "message" | "variant">) => string;
  warning: (message: string, opts?: Omit<ToastInput, "message" | "variant">) => string;
  info: (message: string, opts?: Omit<ToastInput, "message" | "variant">) => string;
  loading: (message: string, opts?: Omit<ToastInput, "message" | "variant">) => string;
  update: (id: string, next: Partial<ToastInput>) => void;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

const DEFAULT_DURATION: Record<ToastVariant, number> = {
  success: 3800,
  info: 4000,
  warning: 5500,
  error: 6500,
  loading: 0, // Persistent until updated or dismissed
};

const MAX_TOASTS = 4;

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const counterRef = useRef(0);

  const clearTimer = useCallback((id: string) => {
    const existing = timersRef.current.get(id);
    if (existing) {
      clearTimeout(existing);
      timersRef.current.delete(id);
    }
  }, []);

  const dismiss = useCallback(
    (id: string) => {
      clearTimer(id);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    },
    [clearTimer]
  );

  const dismissAll = useCallback(() => {
    for (const timer of timersRef.current.values()) {
      clearTimeout(timer);
    }
    timersRef.current.clear();
    setToasts([]);
  }, []);

  const scheduleAutoDismiss = useCallback(
    (id: string, durationMs: number) => {
      clearTimer(id);
      if (durationMs > 0) {
        const timer = setTimeout(() => {
          dismiss(id);
        }, durationMs);
        timersRef.current.set(id, timer);
      }
    },
    [clearTimer, dismiss]
  );

  const show = useCallback(
    (input: ToastInput): string => {
      const variant: ToastVariant = input.variant ?? "info";
      const durationMs =
        typeof input.durationMs === "number"
          ? input.durationMs
          : DEFAULT_DURATION[variant];
      const message = input.message.trim();
      if (!message) return "";

      const explicitId = input.id?.trim();
      let resolvedId = explicitId || `toast_${++counterRef.current}`;

      setToasts((prev) => {
        // Deduplicate by explicit ID (replace in place)
        if (explicitId) {
          const idx = prev.findIndex((t) => t.id === explicitId);
          if (idx !== -1) {
            const copy = [...prev];
            copy[idx] = {
              id: explicitId,
              title: input.title,
              message,
              variant,
              durationMs,
              action: input.action,
            };
            return copy;
          }
        }

        // Deduplicate identical active (variant + message) toast
        const dup = prev.find((t) => t.variant === variant && t.message === message);
        if (dup) {
          resolvedId = dup.id;
          return prev;
        }

        const next: ToastItem = {
          id: resolvedId,
          title: input.title,
          message,
          variant,
          durationMs,
          action: input.action,
        };
        const merged = [...prev, next];
        if (merged.length > MAX_TOASTS) {
          const dropped = merged.shift();
          if (dropped) clearTimer(dropped.id);
        }
        return merged;
      });

      scheduleAutoDismiss(resolvedId, durationMs);
      return resolvedId;
    },
    [clearTimer, scheduleAutoDismiss]
  );

  const update = useCallback(
    (id: string, next: Partial<ToastInput>) => {
      setToasts((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t;
          const variant = next.variant ?? t.variant;
          const durationMs =
            typeof next.durationMs === "number"
              ? next.durationMs
              : next.variant
                ? DEFAULT_DURATION[variant]
                : t.durationMs;
          scheduleAutoDismiss(id, durationMs);
          return {
            ...t,
            ...(next.title !== undefined ? { title: next.title } : {}),
            ...(next.message !== undefined ? { message: next.message } : {}),
            ...(next.action !== undefined ? { action: next.action } : {}),
            variant,
            durationMs,
          };
        })
      );
    },
    [scheduleAutoDismiss]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({
      show,
      success: (message, opts) => show({ ...opts, message, variant: "success" }),
      error: (message, opts) => show({ ...opts, message, variant: "error" }),
      warning: (message, opts) => show({ ...opts, message, variant: "warning" }),
      info: (message, opts) => show({ ...opts, message, variant: "info" }),
      loading: (message, opts) =>
        show({ ...opts, message, variant: "loading", durationMs: 0 }),
      update,
      dismiss,
      dismissAll,
    }),
    [dismiss, dismissAll, show, update]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-4 right-4 left-4 sm:left-auto z-[100] flex flex-col gap-2 sm:w-full sm:max-w-sm"
      >
        {toasts.map((toast) => {
          const isAssertive =
            toast.variant === "error" || toast.variant === "warning";
          const styleMap: Record<ToastVariant, string> = {
            success:
              "border-emerald-500/35 bg-card text-foreground shadow-lg shadow-emerald-500/10",
            error:
              "border-rose-500/40 bg-card text-foreground shadow-lg shadow-rose-500/10",
            warning:
              "border-amber-500/40 bg-card text-foreground shadow-lg shadow-amber-500/10",
            info: "border-primary/35 bg-card text-foreground shadow-lg",
            loading: "border-border bg-card text-foreground shadow-lg",
          };
          const iconMap: Record<ToastVariant, React.ReactNode> = {
            success: (
              <CheckCircle2
                className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
            ),
            error: (
              <AlertCircle
                className="h-4 w-4 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
            ),
            warning: (
              <AlertTriangle
                className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                aria-hidden="true"
              />
            ),
            info: (
              <Info
                className="h-4 w-4 text-primary shrink-0 mt-0.5"
                aria-hidden="true"
              />
            ),
            loading: (
              <Loader2
                className="h-4 w-4 text-primary shrink-0 mt-0.5 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
            ),
          };

          return (
            <div
              key={toast.id}
              role={isAssertive ? "alert" : "status"}
              aria-live={isAssertive ? "assertive" : "polite"}
              className={`pointer-events-auto flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs transition-opacity motion-reduce:transition-none ${styleMap[toast.variant]}`}
            >
              {iconMap[toast.variant]}
              <div className="min-w-0 flex-1 space-y-0.5">
                {toast.title ? (
                  <p className="font-bold text-foreground leading-snug">
                    {toast.title}
                  </p>
                ) : null}
                <p className="text-muted-foreground leading-snug break-words">
                  {toast.message}
                </p>
                {toast.action ? (
                  <button
                    type="button"
                    onClick={() => {
                      toast.action?.onClick();
                      dismiss(toast.id);
                    }}
                    className="mt-1 inline-flex text-[11px] font-bold text-primary hover:underline cursor-pointer"
                  >
                    {toast.action.label}
                  </button>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider.");
  }
  return ctx;
}

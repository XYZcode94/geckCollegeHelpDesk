"use client";

import { useEffect } from "react";

/**
 * Clears sensitive in-memory input state (e.g. passwords) when the user leaves
 * the page, navigates away, or returns via the browser Back/Forward cache.
 * Does NOT clear on visibilitychange so password managers & email tab switching
 * continue to work smoothly.
 */
export function useClearSecretOnLeave(clearFn: () => void): void {
  useEffect(() => {
    const handlePageHide = () => clearFn();
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) clearFn();
    };

    window.addEventListener("pagehide", handlePageHide);
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("pageshow", handlePageShow);
      clearFn();
    };
  }, [clearFn]);
}

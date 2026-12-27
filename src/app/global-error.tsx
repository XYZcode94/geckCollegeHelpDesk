"use client";

import React from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100 p-4 font-sans">
        <div
          role="alert"
          className="w-full max-w-md rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-6 sm:p-8 text-center shadow-sm space-y-4"
        >
          <h1 className="text-xl font-bold">Unable to load portal</h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
            An unexpected error occurred while rendering the application. Please try again.
          </p>
          {error.digest ? (
            <p className="text-xs font-mono text-neutral-500">
              Ref: {error.digest}
            </p>
          ) : null}
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center rounded-xl bg-orange-600 hover:bg-orange-700 text-white px-5 py-2.5 text-sm font-semibold cursor-pointer"
          >
            Reload Page
          </button>
        </div>
      </body>
    </html>
  );
}

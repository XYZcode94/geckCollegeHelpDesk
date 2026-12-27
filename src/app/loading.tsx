import React from "react";

export default function RootLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading page content"
      className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-10 space-y-6"
    >
      <div className="h-8 w-56 rounded-lg bg-muted animate-pulse motion-reduce:animate-none" />
      <div className="h-4 w-80 max-w-full rounded-md bg-muted animate-pulse motion-reduce:animate-none" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
        <div className="h-32 rounded-2xl bg-muted animate-pulse motion-reduce:animate-none" />
        <div className="h-32 rounded-2xl bg-muted animate-pulse motion-reduce:animate-none" />
        <div className="h-32 rounded-2xl bg-muted animate-pulse motion-reduce:animate-none" />
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  );
}

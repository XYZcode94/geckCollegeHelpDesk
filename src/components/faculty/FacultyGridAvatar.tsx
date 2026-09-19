"use client";

import React, { useState } from "react";

interface FacultyGridAvatarProps {
  avatarUrl: string | null;
  name: string;
}

export function FacultyGridAvatar({ avatarUrl, name }: FacultyGridAvatarProps) {
  const [hasError, setHasError] = useState(false);

  const initialChar = name?.trim()?.charAt(0)?.toUpperCase() || "?";

  // If no image URL exists or if the network request fails (404), render the initial letter
  if (!avatarUrl || hasError) {
    return (
      <div className="relative size-14 min-w-14 min-h-14 shrink-0 overflow-hidden rounded-xl border border-primary/20 bg-muted/60 flex items-center justify-center text-lg font-bold text-primary select-none isolate">
        <span aria-hidden="true">{initialChar}</span>
      </div>
    );
  }

  return (
    <div className="relative size-14 min-w-14 min-h-14 shrink-0 overflow-hidden rounded-xl border border-primary/20 bg-muted/60 flex items-center justify-center text-lg font-bold text-primary select-none isolate">
      <div 
        className="relative size-full overflow-hidden rounded-xl"
        style={{ width: "100%", height: "100%", position: "relative", overflow: "hidden" }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={avatarUrl}
          alt={`${name} profile`}
          loading="lazy"
          decoding="async"
          onError={() => setHasError(true)}
          className="pointer-events-none block size-full rounded-xl object-cover"
          style={{
            position: "relative",
            display: "block",
            width: "100%",
            height: "100%",
            maxWidth: "100%",
            maxHeight: "100%",
            objectFit: "cover",
            objectPosition: "50% 20%",
            transform: "none",
            margin: 0,
            top: 0,
            left: 0,
          }}
        />
      </div>
    </div>
  );
}
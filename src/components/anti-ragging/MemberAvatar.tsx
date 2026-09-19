"use client";

import React, { useState } from "react";

interface MemberAvatarProps {
  avatarUrl?: string | null;
  name: string;
  className?: string;
  textClassName?: string;
}

export function MemberAvatar({
  avatarUrl,
  name,
  className = "h-20 w-20 rounded-xl",
  textClassName = "text-xl",
}: MemberAvatarProps) {
  const [hasError, setHasError] = useState(false);

  // If there's no URL or the image failed to load, display the clean fallback badge
  if (!avatarUrl || hasError) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden border border-border bg-primary/10 flex items-center justify-center font-serif font-bold text-primary select-none ${className}`}
        aria-label={name}
      >
        <span className={textClassName}>
          {name?.trim()?.charAt(0)?.toUpperCase() || "M"}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative shrink-0 overflow-hidden border border-border bg-muted flex items-center justify-center ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={avatarUrl}
        alt={name}
        onError={() => setHasError(true)}
        className="h-full w-full object-cover object-top"
      />
    </div>
  );
}
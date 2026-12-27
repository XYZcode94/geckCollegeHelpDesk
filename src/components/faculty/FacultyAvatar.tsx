"use client";

import React, { useState, useEffect } from "react";

interface FacultyAvatarProps {
  personalPhotoUrl?: string | null;
  defaultPhotoUrl?: string | null;
  stableId?: string | null;
  fullName: string;
  className?: string;
}

function resolveAuthoritativePhoto(
  personalPhotoUrl?: string | null,
  defaultPhotoUrl?: string | null
): string | null {
  const personal = personalPhotoUrl?.trim();
  if (personal) return personal;
  const institutional = defaultPhotoUrl?.trim();
  if (institutional) return institutional;
  return null;
}

export function FacultyAvatar({
  personalPhotoUrl,
  defaultPhotoUrl,
  fullName,
  className = "h-20 w-20 sm:h-24 sm:w-24",
}: FacultyAvatarProps) {
  const initialSrc = resolveAuthoritativePhoto(personalPhotoUrl, defaultPhotoUrl);

  const [currentSrc, setCurrentSrc] = useState<string | null>(initialSrc);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    setCurrentSrc(resolveAuthoritativePhoto(personalPhotoUrl, defaultPhotoUrl));
    setHasFailed(false);
  }, [personalPhotoUrl, defaultPhotoUrl]);

  const handleError = () => {
    const cleanPersonal = personalPhotoUrl?.trim() || null;
    const cleanDefault = defaultPhotoUrl?.trim() || null;

    // 1. Personal failed -> try institutional default if distinct
    if (currentSrc === cleanPersonal && cleanDefault && cleanDefault !== cleanPersonal) {
      setCurrentSrc(cleanDefault);
      return;
    }

    // 2. All database photo sources exhausted or failed -> display initial badge
    setHasFailed(true);
  };

  const initialLetter = fullName?.trim()?.charAt(0)?.toUpperCase() || "F";

  if (hasFailed || !currentSrc) {
    return (
      <div
        className={`relative shrink-0 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-serif font-bold shadow-xs select-none ${className}`}
        aria-label={fullName}
      >
        <span className="text-2xl sm:text-3xl">{initialLetter}</span>
      </div>
    );
  }

  return (
    <div
      className={`relative shrink-0 rounded-2xl overflow-hidden bg-primary/10 border border-primary/20 flex items-center justify-center shadow-xs ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={currentSrc}
        alt={fullName}
        loading="lazy"
        decoding="async"
        onError={handleError}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
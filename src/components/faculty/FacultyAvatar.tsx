"use client";

import React, { useState, useEffect } from "react";
import { resolveFacultyPhoto } from "@/lib/facultyPhotoResolver";
import { getLegacyFacultyPhoto } from "@/data/facultyPhotoRegistry";

interface FacultyAvatarProps {
  personalPhotoUrl?: string | null;
  defaultPhotoUrl?: string | null;
  stableId?: string | null;
  fullName: string;
  className?: string;
}

export function FacultyAvatar({
  personalPhotoUrl,
  defaultPhotoUrl,
  stableId,
  fullName,
  className = "h-20 w-20 sm:h-24 sm:w-24",
}: FacultyAvatarProps) {
  const resolved = resolveFacultyPhoto({
    personalPhotoUrl,
    defaultPhotoUrl,
    stableId,
  });

  const [currentSrc, setCurrentSrc] = useState<string | null>(resolved.effectivePhotoUrl);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    const updated = resolveFacultyPhoto({
      personalPhotoUrl,
      defaultPhotoUrl,
      stableId,
    });
    setCurrentSrc(updated.effectivePhotoUrl);
    setHasFailed(false);
  }, [personalPhotoUrl, defaultPhotoUrl, stableId]);

  const handleError = () => {
    const legacyPhoto = getLegacyFacultyPhoto(stableId);

    // Cascading failure steps:
    // 1. Personal failed -> try institutional default
    if (currentSrc === personalPhotoUrl && defaultPhotoUrl) {
      setCurrentSrc(defaultPhotoUrl);
      return;
    }

    // 2. Default failed (or personal failed without a default) -> try legacy mapping
    if (currentSrc !== legacyPhoto && legacyPhoto) {
      setCurrentSrc(legacyPhoto);
      return;
    }

    // 3. All sources exhausted or failed -> display initial badge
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
// src/lib/facultyPhotoResolver.ts

import { getLegacyFacultyPhoto } from "@/data/facultyPhotoRegistry";

export interface PhotoResolutionInput {
  personalPhotoUrl?: string | null;
  defaultPhotoUrl?: string | null;
  stableId?: string | null;
  email?: string | null;
  fullName?: string | null;
}

export interface ResolvedFacultyPhoto {
  effectivePhotoUrl: string | null;
  source: "PERSONAL" | "INSTITUTIONAL" | "LEGACY" | "INITIAL";
}

export function resolveFacultyPhoto(input: PhotoResolutionInput): ResolvedFacultyPhoto {
  // 1. Personal Staff Upload (Staff.avatarUrl)
  const cleanPersonal = input.personalPhotoUrl?.trim();
  if (cleanPersonal && cleanPersonal.length > 0) {
    return {
      effectivePhotoUrl: cleanPersonal,
      source: "PERSONAL",
    };
  }

  // 2. Institutional Database Photo (FacultyMember.defaultPhotoUrl / f.image)
  const cleanDefault = input.defaultPhotoUrl?.trim();
  if (cleanDefault && cleanDefault.length > 0) {
    return {
      effectivePhotoUrl: cleanDefault,
      source: "INSTITUTIONAL",
    };
  }

  // 3. Match by stableId or email in the photo registry
  const legacyPath =
    getLegacyFacultyPhoto(input.stableId) ||
    getLegacyFacultyPhoto(input.email?.toLowerCase().trim());
  if (legacyPath) {
    return {
      effectivePhotoUrl: legacyPath,
      source: "LEGACY",
    };
  }

  // 4. Fallback to public directory matching the faculty member's name
  if (input.fullName && input.fullName.trim().length > 0) {
    return {
      effectivePhotoUrl: `/faculty/${input.fullName.trim()}.jpg`,
      source: "LEGACY",
    };
  }

  return {
    effectivePhotoUrl: null,
    source: "INITIAL",
  };
}
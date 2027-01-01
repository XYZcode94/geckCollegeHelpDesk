import type { Metadata } from "next";

const DEFAULT_SITE_URL = "https://geckcollegehelpdesk.vercel.app";
const configuredSiteUrl =
  process.env.SEO_CANONICAL_URL?.trim() || DEFAULT_SITE_URL;
const parsedSiteUrl = new URL(configuredSiteUrl);

parsedSiteUrl.protocol = "https:";
export const SITE_URL = parsedSiteUrl.origin;

export function absoluteUrl(path: string): string {
  return new URL(path.startsWith("/") ? path : `/${path}`, SITE_URL).toString();
}

export function normalizeRouteSlug(value: string): string | null {
  const slug = value.trim().toLowerCase();
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ? slug : null;
}

interface PageMetadataOptions {
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  robots?: Metadata["robots"];
}

export function createPageMetadata({
  path,
  title,
  description,
  keywords,
  robots,
}: PageMetadataOptions): Metadata {
  const cleanTitle = title.replace(/\s*\|\s*GEC Kishanganj.*$/i, "").trim();
  const socialTitle = `${cleanTitle} | GEC Kishanganj`;
  const socialImage = {
    url: absoluteUrl("/opengraph-image"),
    width: 1200,
    height: 630,
    type: "image/png",
    alt: "Government Engineering College Kishanganj — Official College Portal",
  };

  return {
    title: cleanTitle,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: absoluteUrl(path) },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: absoluteUrl(path),
      siteName: "Government Engineering College Kishanganj",
      title: socialTitle,
      description,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [absoluteUrl(socialImage.url)],
    },
    ...(robots ? { robots } : {}),
  };
}

export function uniqueSitemapEntries<T extends { url: string }>(
  entries: T[]
): T[] {
  const unique = new Map<string, T>();
  for (const entry of entries) {
    const url = new URL(entry.url);
    const key = `${url.origin}${url.pathname}`;
    const current = unique.get(key);
    const hasLastModified = "lastModified" in entry && entry.lastModified != null;
    const currentHasLastModified =
      current && "lastModified" in current && current.lastModified != null;
    if (!current || (hasLastModified && !currentHasLastModified)) {
      unique.set(key, entry);
    }
  }
  return [...unique.values()];
}

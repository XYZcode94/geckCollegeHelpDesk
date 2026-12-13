import type { MetadataRoute } from "next";
import prisma from "@/lib/prisma";
import { campusFeaturesData } from "@/data/campusData";
import { DEPARTMENTS } from "@/data/departments";
import { galleryAlbums } from "@/data/galleryData";
import {
  absoluteUrl,
  normalizeRouteSlug,
  uniqueSitemapEntries,
} from "@/lib/seo";

export const dynamic = "force-dynamic";

const PUBLIC_ROUTES = [
  "/",
  "/about/about-logo",
  "/about/administration",
  "/about/affiliation",
  "/about/contact-us",
  "/about/history",
  "/about/principals-message",
  "/about/vision-mission",
  "/about/visit-us",
  "/admission-help",
  "/anti-ragging",
  "/campus",
  "/campus/dining-schedules",
  "/campus/hostels",
  "/campus/sports-society",
  "/contact",
  "/departments",
  "/download",
  "/gallery",
  "/notices",
  "/resources",
  "/results",
  "/student-helpdesk",
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = PUBLIC_ROUTES.map((path) => ({
    url: absoluteUrl(path),
  }));
  const [departments, resources, features, clubs, albums] = await Promise.all([
    prisma.department
      .findMany({
        select: { slug: true, code: true, updatedAt: true },
      })
      .catch((error) => {
        console.warn("Department sitemap collection skipped:", error);
        return [];
      }),
    prisma.campusResource
      .findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      })
      .catch((error) => {
        console.warn("Resource sitemap collection skipped:", error);
        return [];
      }),
    prisma.campusFeature
      .findMany({
        select: { slug: true, updatedAt: true },
      })
      .catch((error) => {
        console.warn("Campus feature sitemap collection skipped:", error);
        return [];
      }),
    prisma.campusClub
      .findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      })
      .catch((error) => {
        console.warn("Campus club sitemap collection skipped:", error);
        return [];
      }),
    prisma.galleryAlbum
      .findMany({
        where: { isPublished: true, archivedAt: null },
        select: { id: true, updatedAt: true },
      })
      .catch((error) => {
        console.warn("Gallery sitemap collection skipped:", error);
        return null;
      }),
  ]);

  const dynamicRoutes: MetadataRoute.Sitemap = [
    ...(departments.length === 0
      ? Object.values(DEPARTMENTS).map((department) => ({
          url: absoluteUrl(
            `/departments/${normalizeRouteSlug(department.slug) || department.id}`
          ),
        }))
      : []),
    ...departments.flatMap((department) => {
      const slug =
        normalizeRouteSlug(department.slug || "") ||
        normalizeRouteSlug(department.code);
      return slug
        ? [{ url: absoluteUrl(`/departments/${slug}`), lastModified: department.updatedAt }]
        : [];
    }),
    ...resources.flatMap((resource) => {
      const slug = normalizeRouteSlug(resource.slug);
      return slug && slug !== "notices"
        ? [{ url: absoluteUrl(`/resources/${slug}`), lastModified: resource.updatedAt }]
        : [];
    }),
    ...Object.values(campusFeaturesData).map((feature) => ({
      url: absoluteUrl(`/campus/${feature.slug}`),
    })),
    ...features.flatMap((feature) => {
      const slug = normalizeRouteSlug(feature.slug);
      return slug ? [{ url: absoluteUrl(`/campus/${slug}`), lastModified: feature.updatedAt }] : [];
    }),
    ...clubs.flatMap((club) => {
      const slug = normalizeRouteSlug(club.slug.replace(/^\/?clubs\//i, ""));
      return slug ? [{ url: absoluteUrl(`/campus/${slug}`), lastModified: club.updatedAt }] : [];
    }),
    ...(albums
      ? albums.map((album) => ({
          url: absoluteUrl(`/gallery/${encodeURIComponent(album.id)}`),
          lastModified: album.updatedAt,
        }))
      : galleryAlbums.map((album) => ({
          url: absoluteUrl(`/gallery/${encodeURIComponent(album.id)}`),
        }))),
  ];

  return uniqueSitemapEntries([...staticRoutes, ...dynamicRoutes]);
}
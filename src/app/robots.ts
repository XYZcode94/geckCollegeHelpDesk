import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/admin",
        "/staff",
        "/student/",
        "/dashboard",
        "/api",
        "/reset-password",
        "/grievances/track",
        "/sitemap-directory",
        "/developer",
        "/turnstile-challenge",
      ],
    },
    host: SITE_URL,
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
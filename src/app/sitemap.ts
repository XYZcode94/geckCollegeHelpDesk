import type { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://geckishanganj.ac.in";

    // 1. Static Core Pages
    const staticRoutes: MetadataRoute.Sitemap = [
        {
            url: `${baseUrl}/sitemap-directory`,
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 0.7,
        },

        {
            url: `${baseUrl}`,
            lastModified: new Date(),
            changeFrequency: "daily",
            priority: 1.0,
        },
        {
            url: `${baseUrl}/notices`,
            lastModified: new Date(),
            changeFrequency: "hourly",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/results`,
            lastModified: new Date(),
            changeFrequency: "daily",
            priority: 0.9,
        },
        {
            url: `${baseUrl}/admission-help`,
            lastModified: new Date(),
            changeFrequency: "weekly",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/contact`,
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/campus`,
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 0.7,
        },
        {
            url: `${baseUrl}/departments/cse`,
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/departments/aiml`,
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 0.8,
        },
        {
            url: `${baseUrl}/departments/ece`,
            lastModified: new Date(),
            changeFrequency: "monthly",
            priority: 0.8,
        },
    ];

    // 2. Dynamic Database Content (Notices / Circulars)
    let noticeRoutes: MetadataRoute.Sitemap = [];
    try {
        // Replace with direct DB call (Prisma, Mongoose, etc.) or internal fetch
        const res = await fetch(`${baseUrl}/api/notices`, { next: { revalidate: 3600 } });
        if (res.ok) {
            const data = await res.json();
            const notices = Array.isArray(data) ? data : data?.data || [];

            noticeRoutes = notices.map((notice: { id: string; date?: string; updatedAt?: string }) => ({
                url: `${baseUrl}/notices/${notice.id}`,
                lastModified: new Date(notice.updatedAt || notice.date || Date.now()),
                changeFrequency: "weekly",
                priority: 0.7,
            }));
        }
    } catch (err) {
        console.error("Sitemap dynamic notice fetch failed:", err);
    }

    return [...staticRoutes, ...noticeRoutes];
}
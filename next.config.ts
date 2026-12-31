import type { NextConfig } from "next";

const securityHeaders = [
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "Referrer-Policy",
    value: "origin-when-cross-origin",
  },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const staticAssetCacheHeaders = [
  {
    key: "Cache-Control",
    value: "public, max-age=86400, stale-while-revalidate=604800",
  },
];

const nextConfig: NextConfig = {
  allowedDevOrigins: ["10.210.73.9"],
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [65, 75, 85],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      ...[
        "/campus/:path*",
        "/documents/:path*",
        "/faculty/:path*",
        "/favicon/:path*",
        "/logo.png",
        "/footer-monument.png",
      ].map((source) => ({
        source,
        headers: staticAssetCacheHeaders,
      })),
      ...[
        "/admin/:path*",
        "/staff/:path*",
        "/student/:path*",
        "/dashboard/:path*",
        "/reset-password",
        "/grievances/track",
        "/sitemap-directory",
        "/developer",
        "/faculty/:path*",
      ].map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
    ];
  },
  async redirects() {
    return [
      // ── Examination & Scorecards ──
      {
        source: "/result",
        destination: "/results",
        permanent: true,
      },
      {
        source: "/exam-results",
        destination: "/results",
        permanent: true,
      },
      {
        source: "/beu-result",
        destination: "/results",
        permanent: true,
      },
      {
        source: "/beu-results",
        destination: "/results",
        permanent: true,
      },

      // ── Contact & Helpdesk (Typo fixes like /contract) ──
      {
        source: "/contract",
        destination: "/contact",
        permanent: true,
      },
      {
        source: "/contacts",
        destination: "/contact",
        permanent: true,
      },
      {
        source: "/contact-us",
        destination: "/contact",
        permanent: true,
      },
      {
        source: "/helpdesk",
        destination: "/contact",
        permanent: true,
      },

      // ── Notices & Circulars ──
      {
        source: "/notice",
        destination: "/notices",
        permanent: true,
      },
      {
        source: "/circular",
        destination: "/notices",
        permanent: true,
      },
      {
        source: "/circulars",
        destination: "/notices",
        permanent: true,
      },
      {
        source: "/announcements",
        destination: "/notices",
        permanent: true,
      },

      // ── Gallery & Media Archive ──
      {
        source: "/gallary",
        destination: "/gallery",
        permanent: true,
      },
      {
        source: "/gallary/:path*",
        destination: "/gallery/:path*",
        permanent: true,
      },
      {
        source: "/galary",
        destination: "/gallery",
        permanent: true,
      },
      {
        source: "/galary/:path*",
        destination: "/gallery/:path*",
        permanent: true,
      },
      {
        source: "/photos",
        destination: "/gallery",
        permanent: true,
      },

      // ── Academic Resources & Portals ──
      {
        source: "/resource",
        destination: "/resources",
        permanent: true,
      },
      {
        source: "/resource/:slug*",
        destination: "/resources/:slug*",
        permanent: true,
      },
      {
        source: "/syllabus",
        destination: "/resources/curriculum",
        permanent: true,
      },
      {
        source: "/curriculum",
        destination: "/resources/curriculum",
        permanent: true,
      },
      {
        source: "/library",
        destination: "/resources/library",
        permanent: true,
      },
      {
        source: "/timetable",
        destination: "/resources/timetable",
        permanent: true,
      },
      {
        source: "/academic-calendar",
        destination: "/resources/calendar",
        permanent: true,
      },

      // ── Admissions ──
      {
        source: "/admission",
        destination: "/admission-help",
        permanent: true,
      },
      {
        source: "/admissions",
        destination: "/admission-help",
        permanent: true,
      },
      {
        source: "/admission-helpdesk",
        destination: "/admission-help",
        permanent: true,
      },
      {
        source: "/fees",
        destination: "/admission-help",
        permanent: true,
      },
      {
        source: "/fee-structure",
        destination: "/admission-help",
        permanent: true,
      },

      // ── Departments ──
      {
        source: "/department",
        destination: "/departments",
        permanent: true,
      },
      {
        source: "/department/:slug*",
        destination: "/departments/:slug*",
        permanent: true,
      },
      {
        source: "/branches",
        destination: "/departments",
        permanent: true,
      },
      {
        source: "/branch/:slug*",
        destination: "/departments/:slug*",
        permanent: true,
      },

      // ── Campus Life, Hostels & Clubs ──
      {
        source: "/hostel",
        destination: "/campus/hostel",
        permanent: true,
      },
      {
        source: "/hostels",
        destination: "/campus/hostel",
        permanent: true,
      },
      {
        source: "/mess",
        destination: "/campus/mess",
        permanent: true,
      },
      {
        source: "/clubs",
        destination: "/campus",
        permanent: true,
      },

      // ── Placements & Career Cell ──
      {
        source: "/placement",
        destination: "/training-placement",
        permanent: true,
      },
      {
        source: "/placements",
        destination: "/training-placement",
        permanent: true,
      },
      {
        source: "/tpo",
        destination: "/training-placement",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
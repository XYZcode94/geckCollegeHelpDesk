import type { Metadata, Viewport } from "next";
import { unstable_cache } from "next/cache";
import { Manrope } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import Script from "next/script";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/ui/ToastProvider";
import { CelebrationProvider } from "@/components/ui/CelebrationOverlay";
import { ConfirmProvider } from "@/components/ui/ConfirmDialog";
import { NetworkStatusBanner } from "@/components/ui/NetworkStatusBanner";
import SiteShell from "@/components/SiteShell";
import ScrollTransitions from "@/components/ScrollTransitions";
import IconDrawMotion from "@/components/IconDrawMotion";
import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import { absoluteUrl, SITE_URL } from "@/lib/seo";

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3eee3" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: "Government Engineering College Kishanganj | Official Portal",
    template: "%s | GEC Kishanganj",
  },

  description:
    "Official portal of Government Engineering College Kishanganj, Bihar. Access circular notices, semester exam results, departmental admissions, and campus operations.",

  applicationName: "GEC Kishanganj Portal",

  keywords: [
    "GEC Kishanganj",
    "Government Engineering College Kishanganj",
    "GECK",
    "GECK Kishanganj",
    "BEU Patna",
    "Bihar Engineering University",
    "B.Tech Kishanganj",
    "GEC Kishanganj notices",
    "GEC Kishanganj results",
    "GEC Kishanganj syllabus",
    "GECK College Helpdesk",
  ],

  icons: {
    icon: [
      {
        url: "/favicon/favicon.ico",
        type: "image/x-icon",
        sizes: "any",
      },
      {
        url: "/favicon/favicon-16x16-dark.png",
        type: "image/png",
        sizes: "16x16",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/favicon/favicon-16x16-light.png",
        type: "image/png",
        sizes: "16x16",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/favicon/favicon-32x32.png",
        type: "image/png",
        sizes: "32x32",
      },
      {
        url: "/favicon/favicon-48x48.png",
        type: "image/png",
        sizes: "48x48",
      },
      {
        url: "/favicon/favicon-96x96.png",
        type: "image/png",
        sizes: "96x96",
      },
    ],
    apple: [
      {
        url: "/favicon/apple-touch-icon.png",
        type: "image/png",
        sizes: "256x256",
      },
    ],
  },

  manifest: "/favicon/manifest.json",

  authors: [
    {
      name: "Government Engineering College Kishanganj",
      url: SITE_URL,
    },
  ],

  creator: "GEC Kishanganj Technical Team",
  publisher: "Government Engineering College Kishanganj",

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "Government Engineering College Kishanganj",
    title: "Government Engineering College Kishanganj | Official Portal",
    description:
      "Access student notifications, academic circulars, campus helplines, and department desks at GEC Kishanganj.",

    images: [
      {
        url: absoluteUrl("/opengraph-image"),
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Government Engineering College Kishanganj — Official College Portal",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Government Engineering College Kishanganj | Official Portal",
    description:
      "Official academic portal: Notices, examination results, timetables, student helpdesk, and Android app.",
    images: [
      {
        url: absoluteUrl("/opengraph-image"),
        width: 1200,
        height: 630,
        alt: "Government Engineering College Kishanganj — Official College Portal",
      },
    ],
  },

  // Google Search Console Verification
  verification: {
    google: "JPfAuH80VuolNoFCXmsbA0KReQKQXd_mRkoPyncCgY4",
    ...(process.env.BING_SITE_VERIFICATION?.trim()
      ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION.trim() } }
      : {}),
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["EducationalOrganization", "CollegeOrUniversity"],
      "@id": `${SITE_URL}/#organization`,
      name: "Government Engineering College Kishanganj",
      alternateName: ["GEC Kishanganj", "GECK", "GECK Kishanganj"],
      url: SITE_URL,
      logo: absoluteUrl("/logo.png"),
      image: absoluteUrl("/opengraph-image"),
      sameAs: [
        "https://twitter.com/GECKishanganj",
        "https://www.facebook.com/107192218761604",
        "https://www.instagram.com/geckishanganj/",
        "https://www.youtube.com/@geckishanganj_official",
      ],
      parentOrganization: {
        "@type": "EducationalOrganization",
        name: "Bihar Engineering University, Patna",
      },
      address: {
        "@type": "PostalAddress",
        streetAddress: "Mahesh Bathana",
        addressLocality: "Kishanganj",
        addressRegion: "Bihar",
        postalCode: "855107",
        addressCountry: "IN",
      },
      areaServed: {
        "@type": "State",
        name: "Bihar",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "Government Engineering College Kishanganj",
      alternateName: "GECK College Helpdesk Portal",
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en-IN",
    },
  ],
};

const getCachedDepartments = unstable_cache(
  async () => {
    const dbDepts = await prisma.department.findMany({
      select: {
        name: true,
        code: true,
        slug: true,
      },
      orderBy: { code: "asc" },
    });

    return dbDepts.map((d) => ({
      name: d.name,
      code: d.code,
      href: `/departments/${(d.slug || d.code).toLowerCase()}`,
    }));
  },
  ["root-layout-departments"],
  { revalidate: 300, tags: ["departments"] }
);

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let departments: {
    name: string;
    code: string;
    href: string;
  }[] = [];

  if (isDatabaseConfigured()) {
    try {
      departments = await getCachedDepartments();
    } catch (error) {
      console.error(
        "Failed to prefetch departments in RootLayout:",
        error
      );

      departments = [];
    }
  }

  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${manrope.className} min-h-svh flex flex-col bg-background text-foreground antialiased transition-colors duration-300`}
      >
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{if(location.pathname==="/"&&window.innerWidth>=360&&window.innerHeight>=450&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches&&sessionStorage.getItem("geck_emblem_intro_seen")!=="true"){document.documentElement.classList.add("geck-intro-boot");}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
          }}
        />
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-W5NPGDWM"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        <ThemeProvider
          attribute={["class", "data-theme"]}
          defaultTheme="system"
          enableSystem
          enableColorScheme
          disableTransitionOnChange
        >
          <ToastProvider>
            <CelebrationProvider>
              <ConfirmProvider>
                <NetworkStatusBanner />
                <SiteShell initialDepartments={departments}>
                  {children}
                </SiteShell>
              </ConfirmProvider>
            </CelebrationProvider>
          </ToastProvider>

          <ScrollTransitions />
          <IconDrawMotion />

          {/* Google Tag Manager */}
          <Script
            id="google-tag-manager"
            strategy="afterInteractive"
          >
            {`
              (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
              new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
              j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
              'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-W5NPGDWM');
            `}
          </Script>

          {/* Vercel Analytics */}
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import Script from "next/script";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import SiteShell from "@/components/SiteShell";
import ScrollTransitions from "@/components/ScrollTransitions";
import prisma from "@/lib/prisma";

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
});

const siteUrl =
  process.env.SITE_URL ||
  "https://geckcollegehelpdesk.vercel.app/";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Government Engineering College Kishanganj | Official Portal",
    template: "%s | GEC Kishanganj",
  },

  description:
    "Official portal of Government Engineering College Kishanganj, Bihar. Access circular notices, semester exam results, departmental admissions, and campus operations.",

  applicationName: "GEC Kishanganj Portal",

  authors: [
    {
      name: "Government Engineering College Kishanganj",
      url: siteUrl,
    },
  ],

  creator: "GEC Kishanganj Technical Team",
  publisher: "Government Engineering College Kishanganj",

  keywords: [
    "GEC Kishanganj",
    "Government Engineering College Kishanganj",
    "Engineering Admissions Bihar",
    "BCECEB Engineering",
    "AKU Patna",
    "BEU Bihar",
    "Bihar Engineering University",
    "CSE Department GEC Kishanganj",
    "AI ML Engineering Bihar",
    "Semester Results Kishanganj",
  ],

  alternates: {
    canonical: "./",
  },

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Government Engineering College Kishanganj",
    title: "Government Engineering College Kishanganj | Official Portal",
    description:
      "Access student notifications, academic circulars, campus helplines, and department desks at GEC Kishanganj.",

    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Government Engineering College Kishanganj Campus Overview",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "Government Engineering College Kishanganj",
    description:
      "Official academic portal: Notices, examination results, admissions, and campus utilities.",
    images: ["/og-image.jpg"],
  },

  // Google Search Console Verification
  verification: {
    google: "JPfAuH80VuolNoFCXmsbA0KReQKQXd_mRkoPyncCgY4",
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

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon-16x16.png",
    apple: "/apple-touch-icon.png",
  },
};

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

  try {
    const dbDepts = await prisma.department.findMany({
      select: {
        name: true,
        code: true,
        slug: true,
      },
      orderBy: { code: "asc" },
    });

    departments = dbDepts.map((d) => ({
      name: d.name,
      code: d.code,
      href: `/departments/${(d.slug || d.code).toLowerCase()}`,
    }));
  } catch (error) {
    console.error(
      "Failed to prefetch departments in RootLayout:",
      error
    );

    departments = [];
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${manrope.className} min-h-svh flex flex-col bg-background text-foreground antialiased transition-colors duration-300`}
      >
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
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SiteShell initialDepartments={departments}>
            {children}
          </SiteShell>

          <ScrollTransitions />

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
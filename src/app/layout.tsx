import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import CampusStatusStrip from "@/components/CampusStatusStrip";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({ 
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://geckishanganj.ac.in";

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
  authors: [{ name: "Government Engineering College Kishanganj", url: siteUrl }],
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
        url: "/og-image.jpg", // Place your 1200x630 banner in /public/og-image.jpg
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        suppressHydrationWarning
        className={`${inter.className} min-h-screen flex flex-col bg-background text-foreground antialiased transition-colors duration-300`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {/* Automatically hidden on mobile (<768px), rendered on desktop */}
          <CampusStatusStrip />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
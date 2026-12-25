"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  FileCheck2,
  GraduationCap,
  Images,
  LifeBuoy,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  PhoneCall,
  Smartphone,
  UserRound,
} from "lucide-react";
import VisitorCounter from "@/components/VisitorCounter";

const exploreLinks = [
  { label: "Departments", href: "/departments", icon: Building2 },
  { label: "Campus Life", href: "/campus", icon: GraduationCap },
  { label: "Photo Gallery", href: "/gallery", icon: Images },
  { label: "Resources", href: "/resources", icon: BookOpen },
  { label: "Notices", href: "/notices", icon: Megaphone },
] as const;

const supportLinks = [
  { label: "Admissions 2026", href: "/admission-help", icon: Award },
  { label: "Android App", href: "/download", icon: Smartphone },
  { label: "Placements", href: "/training-placement", icon: Briefcase },
  { label: "Exam Results", href: "/result", icon: FileCheck2 },
  { label: "Student Portal", href: "/student/login", icon: UserRound },
  { label: "Help Desk", href: "/student-helpdesk", icon: LifeBuoy },
  { label: "Contact", href: "/contact", icon: Phone },
] as const;

export const Footer = () => {
  return (
    <footer className="group/footer relative w-full overflow-hidden border-t border-border bg-card dark:bg-[#111111] text-card-foreground text-sm transition-colors">
      {/* Emergency Ribbon */}
      <div className="relative z-30 border-b border-primary/15 bg-primary/[0.07] dark:bg-primary/[0.09]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-1.5 px-4 py-1.5 text-center sm:flex-row sm:gap-4 sm:px-6 sm:text-left lg:px-8 xl:px-12">
          <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 text-xs font-medium text-foreground sm:justify-start">
            <PhoneCall className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span>24/7 Campus Emergency</span>
            <a
              href="tel:18000019911"
              className="font-mono font-bold text-primary hover:underline"
            >
              1800-001-9911
            </a>
          </div>

          <Link
            href="/student-helpdesk"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-primary transition-all hover:gap-2 hover:underline"
          >
            <span>Student Help Desk</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Main Footer Content + Subtle Monument Silhouette */}
      <div className="relative isolate overflow-hidden bg-card dark:bg-[#050504]">
        {/* Monument Silhouette blended directly behind footer content */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-36 w-full select-none overflow-hidden sm:h-40 md:h-44"
          aria-hidden="true"
        >
          <div className="relative h-full w-full">
            <Image
              src="/footer-monument.png"
              alt=""
              fill
              sizes="100vw"
              priority={false}
              className="object-cover object-bottom opacity-[0.12] contrast-110 mix-blend-multiply transition-all duration-500 dark:opacity-[0.15] dark:invert dark:brightness-110 dark:contrast-125 dark:mix-blend-screen"
              style={{ imageRendering: "-webkit-optimize-contrast" }}
            />
            <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-card via-card/65 to-transparent dark:from-[#050504] dark:via-[#050504]/55" />
          </div>
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-7 lg:px-8 xl:px-12">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_0.8fr_1.2fr] lg:gap-10 xl:gap-14">
            {/* College Identity & Contact */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <Link href="/" className="group inline-flex max-w-full items-center gap-2.5">
                  <Image
                    src="/logo.png"
                    width={40}
                    height={40}
                    alt="GEC Kishanganj logo"
                    className="h-9 w-9 shrink-0 object-contain transition-transform duration-300 group-hover:scale-105 sm:h-10 sm:w-10"
                  />
                  <span className="min-w-0">
                    <strong className="block truncate font-serif text-base font-bold leading-tight text-foreground">
                      GEC Kishanganj
                    </strong>
                    <span className="block text-[9.5px] font-bold uppercase tracking-[0.12em] text-muted-foreground sm:text-[10px]">
                      Government Engineering College
                    </span>
                  </span>
                </Link>

                {/* Social Links */}
                <div className="flex items-center gap-1">
                  <span className="mr-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Connect
                  </span>

                  <SocialLink href="https://twitter.com/GECKishanganj" label="X (Twitter)">
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </SocialLink>

                  <SocialLink href="https://www.facebook.com/107192218761604" label="Facebook">
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.82 0-1.666.28-1.666 1.369v2.611h3.702l-.571 3.667h-3.131v7.98h-5.438z" />
                    </svg>
                  </SocialLink>

                  <SocialLink href="https://www.instagram.com/geckishanganj/" label="Instagram">
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  </SocialLink>

                  <SocialLink href="https://www.youtube.com/@geckishanganj_official" label="YouTube">
                    <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M23.498 6.186a2.994 2.994 0 0 0-2.107-2.12C19.533 3.55 12 3.55 12 3.55s-7.533 0-9.391.516a2.994 2.994 0 0 0-2.107 2.12C0 8.056 0 12 0 12s0 3.944.502 5.814a2.994 2.994 0 0 0 2.107 2.12C4.467 20.45 12 20.45 12 20.45s7.533 0 9.391-.516a2.994 2.994 0 0 0 2.107-2.12C24 15.944 24 12 24 12s0-3.944-.502-5.814ZM9.6 15.55v-7.1l6.3 3.55-6.3 3.55Z" />
                    </svg>
                  </SocialLink>
                </div>
              </div>

              <p className="mt-2 max-w-lg text-xs leading-relaxed text-muted-foreground">
                Affiliated with Bihar Engineering University (BEU), Patna &amp; approved by AICTE, New Delhi.
              </p>

              {/* Contact List */}
              <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="leading-snug">
                    Mahesh Bathana, Kishanganj, Bihar — 855107
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span>
                    <a
                      href="tel:9570872406"
                      className="font-semibold text-foreground transition-colors hover:text-primary"
                    >
                      +91 95708 72406
                    </a>{" "}
                    <span className="text-[11px] text-muted-foreground">(Admission)</span>
                  </span>
                </div>

                <div className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
                    <span className="break-all sm:break-normal">
                      <a
                        href="mailto:geckishanganj@gmail.com"
                        className="font-medium text-foreground transition-colors hover:text-primary"
                      >
                        geckishanganj@gmail.com
                      </a>{" "}
                      <span className="text-[11px]">(Principal)</span>
                    </span>
                    <span className="break-all sm:break-normal">
                      <a
                        href="mailto:geck.tpo@gmail.com"
                        className="font-medium text-foreground transition-colors hover:text-primary"
                      >
                        geck.tpo@gmail.com
                      </a>{" "}
                      <span className="text-[11px]">(TPO)</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Clean side-by-side 2-column grid on mobile, balanced columns on desktop */}
            <div className="grid grid-cols-2 gap-6 border-t border-border/70 pt-4 lg:contents lg:border-t-0 lg:pt-0">
              <FooterLinks title="Explore Campus" links={exploreLinks} />
              <FooterLinks title="Support & Portals" links={supportLinks} twoColumns />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Sub-Footer */}
      <div className="relative z-30 border-t border-border bg-background/95 dark:bg-[#111111]">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-1.5 px-4 py-2.5 text-center text-[11px] text-muted-foreground sm:px-6 md:flex-row md:items-center md:justify-between md:text-left lg:px-8 xl:px-12">
          <span>
            © 2026 GEC Kishanganj. All rights reserved.
          </span>

          <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 md:justify-end">
            <VisitorCounter />
            <span aria-hidden="true" className="text-border">•</span>
            <span>AICTE Approved</span>
            <span aria-hidden="true" className="hidden sm:inline text-border">•</span>
            <Link
              href="/developer"
              className="inline-flex items-center gap-1 font-bold text-primary transition-colors hover:underline"
            >
              <span>Engineering Team</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

function SocialLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="inline-flex h-7 w-7 shrink-0 items-center justify-center text-muted-foreground transition-all duration-200 hover:-translate-y-0.5 hover:text-primary"
    >
      {children}
    </a>
  );
}

function FooterLinks({
  title,
  links,
  twoColumns = false,
}: {
  title: string;
  links: readonly {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
  twoColumns?: boolean;
}) {
  return (
    <nav aria-label={title} className="relative z-20 min-w-0">
      <h3 className="mb-2 font-serif text-[11px] font-bold uppercase tracking-wider text-foreground">
        {title}
      </h3>

      <ul
        className={
          twoColumns
            ? "grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2"
            : "space-y-1"
        }
      >
        {links.map(({ label, href, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="group/link flex min-h-7 items-center gap-2 rounded-lg text-xs text-muted-foreground transition-all hover:text-primary sm:text-[13px]"
            >
              <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground/70 transition-colors group-hover/link:text-primary" />
              <span className="truncate">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Footer;

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronDown, Mail, MapPin, Phone, PhoneCall, Users } from "lucide-react";

const exploreLinks = [
  ["Academics", "/departments"],
  ["Campus Life", "/campus"],
  ["Photo Gallery", "/gallery"],
  ["Research & Resources", "/resources"],
  ["Official Notices", "/notices"],
] as const;

const supportLinks = [
  ["Admissions 2026", "/admission-help"],
  ["Training & Placement", "/training-placement"],
  ["Exam Results", "/result"],
  ["Student Portal", "/student/login"],
  ["Contact & Helpdesk", "/contact"],
] as const;

const DEFAULT_DEPT_LINKS: [string, string][] = [
  ["Computer Science (CSE)", "/departments/cse"],
  ["AI & Machine Learning (AIML)", "/departments/aiml"],
  ["Electronics & Comm. (ECE)", "/departments/ece"],
  ["Electrical Engg. (EE)", "/departments/ee"],
  ["Mechanical Engg. (MECH)", "/departments/mech"],
  ["Civil Engineering (CIVIL)", "/departments/civil"],
];

function FooterVisitorBadge() {
  const [count, setCount] = useState<number>(14280);

  useEffect(() => {
    const hasTracked = sessionStorage.getItem("gec_visit_recorded");
    const storedCount = localStorage.getItem("gec_visitor_cache");

    if (storedCount) {
      setCount(parseInt(storedCount, 10));
    }

    const updateCounter = async () => {
      try {
        const key = "gec-kishanganj-bihar-portal";
        const namespace = "geckishanganj.ac.in";
        const url = hasTracked
          ? `https://api.counterapi.dev/v1/${namespace}/${key}`
          : `https://api.counterapi.dev/v1/${namespace}/${key}/up`;

        const res = await fetch(url, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data?.count) {
            const finalCount = 14200 + Number(data.count);
            setCount(finalCount);
            localStorage.setItem("gec_visitor_cache", finalCount.toString());
            sessionStorage.setItem("gec_visit_recorded", "true");
            return;
          }
        }
        throw new Error("API fallback");
      } catch {
        const base = storedCount ? parseInt(storedCount, 10) : 14280;
        const nextVal = hasTracked ? base : base + 1;
        setCount(nextVal);
        localStorage.setItem("gec_visitor_cache", nextVal.toString());
        sessionStorage.setItem("gec_visit_recorded", "true");
      }
    };

    updateCounter();
  }, []);

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-1 text-[11px] text-muted-foreground">
      <Users className="h-3 w-3 text-primary" />
      <span>Total Visitors:</span>
      <span className="font-mono font-bold text-foreground">
        {count.toLocaleString()}
      </span>
    </div>
  );
}

export const Footer = () => {
  const [departmentLinks, setDepartmentLinks] = useState<[string, string][]>(DEFAULT_DEPT_LINKS);

  useEffect(() => {
    let isMounted = true;
    fetch("/api/departments")
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return;
        const list = data.departments || data.data;
        if (Array.isArray(list) && list.length > 0) {
          const mapped: [string, string][] = list.map((d: any) => [
            `${d.name} (${d.code})`,
            `/departments/${(d.slug || d.code || d.id).toLowerCase()}`,
          ]);
          setDepartmentLinks(mapped);
        }
      })
      .catch(() => {
        // Fallback remains active
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <footer className="w-full border-t border-border bg-card text-card-foreground text-sm transition-colors">
      {/* ── Top Emergency Ribbon ── */}
      <div className="border-b border-border bg-primary/10 py-3">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 sm:flex-row sm:px-8 lg:px-12">
          <p className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <PhoneCall className="h-4 w-4 text-primary" />
            24/7 Campus Emergency Desk{" "}
            <span className="text-primary font-bold">1800-001-9911</span>
          </p>
          <Link
            href="/contact"
            className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline transition-colors cursor-pointer"
          >
            Contact the helpdesk <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* ── Main Footer Grid ── */}
      <div className="mx-auto grid max-w-7xl gap-9 px-5 py-14 sm:px-8 md:grid-cols-[1.2fr_.5fr_.6fr_.6fr] lg:px-12">
        {/* College Identity & Official Contacts */}
        <div>
          <Link href="/" className="inline-flex items-center gap-3 group">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-background border border-border p-1.5 shadow-xs transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/logo.png"
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
                alt="GEC Kishanganj logo"
              />
            </div>
            <span>
              <strong className="block text-base text-foreground font-serif">
                GEC Kishanganj
              </strong>
              <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[.13em] text-muted-foreground">
                Government Engineering College
              </span>
            </span>
          </Link>

          <p className="mt-5 max-w-sm leading-relaxed text-muted-foreground text-xs sm:text-sm">
            Affiliated with Bihar Engineering University (BEU), Patna, approved by AICTE, New Delhi. Dedicated to technical excellence and cultivating ethical engineers for Bihar and beyond.
          </p>

          {/* Directory Contacts */}
          <div className="mt-6 space-y-2.5 text-xs text-muted-foreground">
            <p className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span>Mahesh Bathana, Kishanganj, Bihar — 855107</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-primary" />
              <span>
                Call us:{" "}
                <a
                  href="tel:9570872406"
                  className="font-semibold text-foreground hover:text-primary transition-colors"
                >
                  +91 95708 72406
                </a>{" "}
                <span className="text-[11px] text-muted-foreground">(Admission)</span>
              </span>
            </p>
            <div className="flex items-start gap-2">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="space-y-1">
                <div>
                  <a
                    href="mailto:geckishanganj@gmail.com"
                    className="font-medium text-foreground hover:text-primary transition-colors"
                  >
                    geckishanganj@gmail.com
                  </a>{" "}
                  <span className="text-[11px] text-muted-foreground">(Principal)</span>
                </div>
                <div>
                  <a
                    href="mailto:geck.tpo@gmail.com"
                    className="font-medium text-foreground hover:text-primary transition-colors"
                  >
                    geck.tpo@gmail.com
                  </a>{" "}
                  <span className="text-[11px] text-muted-foreground">(TPO)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Social Links */}
          <div className="mt-6 flex items-center gap-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Find us on:
            </span>
            <div className="flex items-center gap-2">
              <a
                href="https://x.com/GECkishanganj"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter / X"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=100084218806546"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.82 0-1.666.28-1.666 1.369v2.611h3.702l-.571 3.667h-3.131v7.98h-5.438z" />
                </svg>
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-border bg-background text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        <FooterLinks title="Engineering Branches" links={departmentLinks} />
        <FooterLinks title="Explore Campus" links={exploreLinks} />
        <FooterLinks title="Support & Portals" links={supportLinks} />
      </div>

      {/* ── Bottom Sub-footer ── */}
      <div className="border-t border-border bg-background/50 py-5">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 text-[11px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
          <span>© 2026 Government Engineering College Kishanganj. All rights reserved.</span>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <FooterVisitorBadge />
            <span className="hidden sm:inline text-border">|</span>
            <span>AICTE Approved</span>
            <span>BEU Patna Affiliated</span>
            <Link
              href="/developer"
              className="text-primary font-bold hover:underline transition-colors"
            >
              Engineering Team
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: readonly (readonly [string, string])[] | [string, string][];
}) {
  return (
    <details className="footer-links" open>
      <summary className="flex items-center justify-between cursor-pointer font-serif font-bold text-foreground text-xs uppercase tracking-wider mb-3">
        {title}
        <ChevronDown className="h-4 w-4 md:hidden" />
      </summary>
      <div className="flex flex-col gap-2.5">
        {links.map(([label, href]) => (
          <Link
            key={href}
            href={href}
            className="group flex items-center justify-between text-xs text-muted-foreground hover:text-primary transition-colors"
          >
            <span className="truncate pr-2">{label}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-60 transition-transform duration-200 group-hover:-rotate-45 group-hover:opacity-100" />
          </Link>
        ))}
      </div>
    </details>
  );
}

export default Footer;
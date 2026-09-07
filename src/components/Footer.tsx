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
  ["Exam Results", "/results"],
  ["Student Portal", "/student/login"],
  ["Contact & Helpdesk", "/contact"],
] as const;

function FooterVisitorBadge() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    const isRecorded = sessionStorage.getItem("gec_visit_recorded");
    const endpoint = isRecorded
      ? "https://api.counterapi.dev/v1/gec-kishanganj-bihar/visits"
      : "https://api.counterapi.dev/v1/gec-kishanganj-bihar/visits/up";

    fetch(endpoint)
      .then((res) => res.json())
      .then((data) => {
        if (data?.count) {
          setCount(data.count);
          sessionStorage.setItem("gec_visit_recorded", "true");
        }
      })
      .catch(() => setCount(null));
  }, []);

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-[#b6c2d7]">
      <Users className="h-3 w-3 text-[#e7b64b]" />
      <span>Total Visitors:</span>
      <span className="font-mono font-bold text-white">
        {count !== null ? count.toLocaleString() : "..."}
      </span>
    </div>
  );
}

export const Footer = () => (
  <footer className="site-footer minimal-footer text-sm">
    {/* ── Top Emergency Ribbon ── */}
    <div className="minimal-footer-alert">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-3 sm:flex-row sm:px-8 lg:px-12">
        <p className="flex items-center gap-2 text-xs font-semibold text-[#fff8e8]">
          <PhoneCall className="h-4 w-4 text-[#e7b64b]" />
          24/7 Campus Emergency Desk <span className="text-[#e7b64b]">1800-001-9911</span>
        </p>
        <Link
          href="/contact"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#e7b64b] transition-colors hover:text-white"
        >
          Contact the helpdesk <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>

    {/* ── Main Footer Grid ── */}
    <div className="mx-auto grid max-w-7xl gap-9 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_.6fr_.6fr] lg:px-12">
      {/* College Identity & Official Contacts */}
      <div>
        <Link href="/" className="inline-flex items-center gap-3 group">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-card border border-border p-1.5 shadow-xs transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/logo.png"
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
              alt="GEC Kishanganj logo"
            />
          </div>
          <span>
            <strong className="block text-base text-white">GEC Kishanganj</strong>
            <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[.13em] text-[#b6c2d7]">
              Government Engineering College
            </span>
          </span>
        </Link>

        <p className="mt-5 max-w-sm leading-relaxed text-[#b6c2d7]">
          Affiliated with Bihar Engineering University (BEU), Patna, approved by AICTE, New Delhi. Dedicated to technical excellence and cultivating ethical engineers for Bihar and beyond.
        </p>

        {/* Official Directory Contacts */}
        <div className="mt-6 space-y-2.5 text-xs text-[#b6c2d7]">
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#e7b64b]" />
            <span>Mahesh Bathana, Kishanganj, Bihar — 855107</span>
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-[#e7b64b]" />
            <span>
              Call us:{" "}
              <a href="tel:9570872406" className="font-semibold text-white hover:text-[#e7b64b] transition-colors">
                +91 95708 72406
              </a>{" "}
              <span className="text-[11px] text-[#b6c2d7]/80">(Admission)</span>
            </span>
          </p>
          <div className="flex items-start gap-2">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#e7b64b]" />
            <div className="space-y-1">
              <div>
                <a
                  href="mailto:geckishanganj@gmail.com"
                  className="font-medium text-white hover:text-[#e7b64b] transition-colors"
                >
                  geckishanganj@gmail.com
                </a>{" "}
                <span className="text-[11px] text-[#b6c2d7]/80">(Principal)</span>
              </div>
              <div>
                <a
                  href="mailto:geck.tpo@gmail.com"
                  className="font-medium text-white hover:text-[#e7b64b] transition-colors"
                >
                  geck.tpo@gmail.com
                </a>{" "}
                <span className="text-[11px] text-[#b6c2d7]/80">(TPO)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Social Links */}
        <div className="mt-6 flex items-center gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#b6c2d7]/70">Find us on:</span>
          <div className="flex items-center gap-2">
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Twitter / X"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#b6c2d7] transition-colors hover:border-[#e7b64b] hover:text-[#e7b64b]"
            >
              <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-[#b6c2d7] transition-colors hover:border-[#e7b64b] hover:text-[#e7b64b]"
            >
              <svg className="h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.82 0-1.666.28-1.666 1.369v2.611h3.702l-.571 3.667h-3.131v7.98h-5.438z" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <FooterLinks title="Explore" links={exploreLinks} />
      <FooterLinks title="Support & Portals" links={supportLinks} />
    </div>

    {/* ── Bottom Sub-footer ── */}
    <div className="border-t border-white/10">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-5 text-[11px] text-[#9dacbf] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <span>© 2026 Government Engineering College Kishanganj. All rights reserved.</span>

        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <FooterVisitorBadge />
          <span className="hidden sm:inline text-white/20">|</span>
          <span>AICTE Approved</span>
          <span>BEU Patna Affiliated</span>
          <Link href="/developer" className="text-[#e7b64b] transition-colors hover:text-white">
            Engineering Team
          </Link>
        </div>
      </div>
    </div>
  </footer>
);

function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: readonly (readonly [string, string])[];
}) {
  return (
    <details className="footer-links" open>
      <summary>
        {title}
        <ChevronDown className="h-4 w-4" />
      </summary>
      <div>
        {links.map(([label, href]) => (
          <Link key={href} href={href} className="group flex items-center justify-between">
            <span>{label}</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-rotate-45" />
          </Link>
        ))}
      </div>
    </details>
  );
}

export default Footer;
"use client";

import Link from "next/link";
import { ArrowRight, ChevronDown, GraduationCap, Mail, MapPin, PhoneCall } from "lucide-react";

const exploreLinks = [
  ["Academics", "/departments"],
  ["Campus life", "/campus"],
  ["Research & resources", "/resources"],
  ["Notices", "/notices"],
] as const;

const supportLinks = [
  ["Admissions", "/admission-help"],
  ["Exam results", "/results"],
  ["Student portal", "/student/login"],
  ["Contact & helpdesk", "/contact"],
] as const;

export const Footer = () => (
  <footer className="site-footer minimal-footer text-sm">
    <div className="minimal-footer-alert">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-3 sm:flex-row sm:px-8 lg:px-12">
        <p className="flex items-center gap-2 text-xs font-semibold text-[#fff8e8]"><PhoneCall className="h-4 w-4 text-[#e7b64b]" />24/7 Campus Emergency Desk <span className="text-[#e7b64b]">1800-001-9911</span></p>
        <Link href="/contact" className="inline-flex items-center gap-1 text-xs font-bold text-[#e7b64b] hover:text-white">Contact the helpdesk <ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
    </div>

    <div className="mx-auto grid max-w-7xl gap-9 px-5 py-14 sm:px-8 md:grid-cols-[1.35fr_.65fr_.65fr] lg:px-12">
      <div>
        <Link href="/" className="inline-flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e0ad42] text-[#09162a]"><GraduationCap className="h-6 w-6" /></span>
          <span><strong className="block text-base text-white">GEC Kishanganj</strong><span className="mt-0.5 block text-[10px] font-bold uppercase tracking-[.13em] text-[#b6c2d7]">Government Engineering College</span></span>
        </Link>
        <p className="mt-5 max-w-sm leading-relaxed text-[#b6c2d7]">A constituent college of Bihar Engineering University, helping ambitious students build the skills and character to shape what comes next.</p>
        <div className="mt-6 space-y-2 text-xs text-[#b6c2d7]"><p className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#e7b64b]" />Mahesh Bathna, Kishanganj, Bihar — 855107</p><p className="flex gap-2"><Mail className="h-4 w-4 shrink-0 text-[#e7b64b]" />principal@geckishanganj.ac.in</p></div>
      </div>
      <FooterLinks title="Explore" links={exploreLinks} />
      <FooterLinks title="Support" links={supportLinks} />
    </div>

    <div className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-5 text-[11px] text-[#9dacbf] sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12"><span>© 2026 Government Engineering College Kishanganj</span><div className="flex gap-4"><span>AICTE approved</span><span>BEU affiliated</span><Link href="/developer" className="text-[#e7b64b] hover:text-white">Engineering team</Link></div></div></div>
  </footer>
);

function FooterLinks({ title, links }: { title: string; links: readonly (readonly [string, string])[] }) {
  return <details className="footer-links" open>
    <summary>{title}<ChevronDown className="h-4 w-4" /></summary>
    <div>{links.map(([label, href]) => <Link key={href} href={href}>{label}<ArrowRight className="h-3.5 w-3.5" /></Link>)}</div>
  </details>;
}

export default Footer;

"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronRight,
  Compass,
  Cpu,
  GraduationCap,
  Landmark,
  Sparkles,
  Wrench,
  Bell,
} from "lucide-react";
import { DEPARTMENTS } from "@/data/departments";
import RecruiterMarquee from "@/components/RecruiterMarquee";

type Notice = { id: string; title: string; category: string };
type Department = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  href: string;
};

const academicPillars = [
  {
    icon: Cpu,
    tag: "COMPUTING",
    title: "Advanced Computing Suites",
    desc: "High-throughput server environments, GPU-accelerated workstations, and full-stack development clusters for CSE and AIML.",
    href: "/departments/cse",
    linkText: "View Computing Labs",
  },
  {
    icon: Wrench,
    tag: "ROBOTICS",
    title: "e-Yantra & Robotics Studio",
    desc: "Embedded systems, ROS2 controllers, mechatronics benches, and automation platforms preparing teams for national competitions.",
    href: "/campus/eyantra-club",
    linkText: "Explore Robotics",
  },
  {
    icon: BookOpen,
    tag: "REPOSITORY",
    title: "Central Digital Library",
    desc: "85,000+ technical volumes, remote access to IEEE/ACM journals, and air-conditioned 24/7 quiet study carrels.",
    href: "/resources/library",
    linkText: "Access Library Portal",
  },
  {
    icon: Building2,
    tag: "HEAVY LABS",
    title: "Core Mechanics & Civil Suites",
    desc: "Concrete testing UTMs, fluid dynamics flumes, heat transfer benches, and survey total stations fulfilling industrial standards.",
    href: "/departments/civil",
    linkText: "Browse Engineering Labs",
  },
  {
    icon: Sparkles,
    tag: "INNOVATION",
    title: "Startup & Incubation Desk",
    desc: "Mentorship, patent filing guidance, and project grant coordination under the Bihar Startup Policy and national hackathons.",
    href: "/resources",
    linkText: "Explore Initiatives",
  },
  {
    icon: Compass,
    tag: "ACADEMICS",
    title: "Outcome-Based Curriculum",
    desc: "Industry-aligned choice-based credit scheme (CBCS) governed directly by Bihar Engineering University (BEU), Patna.",
    href: "/departments",
    linkText: "Curriculum Schemes",
  },
];

const galleryItems = [
  {
    title: "Central Academic Complex",
    category: "Campus Architecture",
    tag: "Main Administrative Wing",
    image: "/campus/hero.jpg",
  },
  {
    title: "Central Digital Library & Reading Hall",
    category: "Academic Facilities",
    tag: "85,000+ Volumes",
    image: "/campus/library.jpg",
  },
  {
    title: "e-Yantra Robotics & Embedded Studio",
    category: "Innovation Suites",
    tag: "IIT Bombay Initiative",
    image: "/campus/hero.jpg",
  },
  {
    title: "Residential Hostels & Green Lawns",
    category: "Student Life",
    tag: "Boys & Girls Wings",
    image: "/campus/library.jpg",
  },
  {
    title: "High Performance Computing Suite",
    category: "Departmental Labs",
    tag: "AI / ML Workstations",
    image: "/campus/hero.jpg",
  },
  {
    title: "River Mahananda Front Campus",
    category: "Campus Grounds",
    tag: "33+ Acre Eco Grounds",
    image: "/campus/library.jpg",
  },
];

export default function CollegeLandingPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [openNoticeId, setOpenNoticeId] = useState<string | null>("__first__");
  const [dbDepartments, setDbDepartments] = useState<any[]>([]);
  const heroRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      fetch("/api/notices").then((r) => r.json()).catch(() => null),
      fetch("/api/departments").then((r) => r.json()).catch(() => null),
    ]).then(([n, d]) => {
      if (!isMounted) return;
      if (n?.success && Array.isArray(n.data)) setNotices(n.data);
      if (d?.success && Array.isArray(d.departments)) setDbDepartments(d.departments);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  useLayoutEffect(() => {
    if (reducedMotion || !heroRef.current) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        ".hero-reveal",
        { y: 38, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, stagger: 0.12, ease: "power3.out", delay: 0.1 }
      );
      gsap.to(".hero-photo", { scale: 1.07, duration: 12, ease: "none", repeat: -1, yoyo: true });
    }, heroRef);
    return () => context.revert();
  }, [reducedMotion]);

  const departments: Department[] = useMemo(() => {
    const staticList = Object.values(DEPARTMENTS);
    return staticList.map((s) => {
      const dbMatch = dbDepartments.find(
        (d) => d.code?.toLowerCase() === s.code.toLowerCase() || d.id === s.id
      );
      return {
        id: s.id,
        code: s.code,
        name: dbMatch?.name || s.name,
        description: dbMatch?.description || s.overview,
        href: `/departments/${s.id}`,
      };
    });
  }, [dbDepartments]);

  const noticeList = notices.length
    ? notices.slice(0, 4)
    : [
        { id: "1", title: "B.Tech admissions — 2026 reporting information", category: "Admissions" },
        { id: "2", title: "Academic calendar, odd semester examination schedule", category: "Academic" },
        { id: "3", title: "Registration open: Innovation & Robotics Club", category: "Campus" },
        { id: "4", title: "Mandatory document verification circular for freshers", category: "Admissions" },
      ];

  const marqueeCards = [...galleryItems, ...galleryItems];

  return (
    <div className="home-editorial overflow-x-hidden">
      {/* ── 1. Hero Section ── */}
      <section ref={heroRef} className="hero-editorial relative isolate min-h-[760px] overflow-hidden bg-[#09162a] text-white">
        <div className="hero-photo absolute inset-0 bg-cover bg-center" style={{ backgroundImage: "url('/campus/hero.jpg')" }} />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,16,34,.94)_0%,rgba(5,16,34,.64)_49%,rgba(5,16,34,.18)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#09162a] to-transparent" />

        <div className="relative mx-auto flex min-h-[760px] max-w-7xl flex-col justify-end px-5 pb-10 pt-32 sm:px-8 lg:px-12">
          <div className="max-w-3xl">
            <p className="hero-reveal eyebrow text-[#e7b64b]">
              <span className="mr-2 inline-block h-2 w-2 rounded-full bg-current" />
              GOVERNMENT ENGINEERING COLLEGE KISHANGANJ · EST. 2019
            </p>
            <h1 className="hero-reveal mt-5 font-serif text-6xl font-semibold leading-[.92] tracking-tight sm:text-7xl lg:text-8xl">
              Engineering<br />with <em className="not-italic text-[#dba637]">purpose.</em>
            </h1>
            <p className="hero-reveal mt-7 max-w-xl text-lg leading-relaxed text-slate-200 sm:text-xl">
              Government Engineering College Kishanganj is where curiosity becomes capability — and ambitious students build a better Bihar.
            </p>
            <div className="hero-reveal mt-8 flex flex-wrap gap-3">
              <Link href="/admission-help" className="editorial-button">
                Admissions 2026 <ArrowRight size={17} />
              </Link>
              <Link href="/departments" className="editorial-button editorial-button-ghost">
                Explore academics <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>

          <div className="hero-reveal mt-14 grid max-w-4xl grid-cols-2 gap-4 border-t border-white/25 pt-5 sm:grid-cols-4">
            {[
              ["2019", "Established"],
              ["6", "B.Tech branches"],
              ["60", "Seats per branch"],
              ["Bihar", "Built for progress"],
            ].map(([a, b]) => (
              <div key={b}>
                <strong className="font-serif text-3xl text-[#e7b64b]">{a}</strong>
                <span className="mt-1 block text-xs uppercase tracking-[.16em] text-slate-300">{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 2. Official Notice Board (Fold 2) ── */}
      <section className="border-b border-border bg-card py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid gap-8 lg:grid-cols-[.85fr_1.15fr] items-start">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-0.5 text-xs font-bold text-primary">
                <Bell className="h-3.5 w-3.5" />
                <span>OFFICIAL BULLETIN & CIRCULARS</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-foreground tracking-tight">
                Announcements & Directives
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground max-w-md">
                Timely university updates, semester examination datesheets, and counseling guidelines released by the Registrar&apos;s Office.
              </p>
              <div className="pt-2">
                <Link
                  href="/notices"
                  className="editorial-button inline-flex items-center gap-2"
                >
                  <span>View All Circulars</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
              {noticeList.map((notice, index) => {
                const isOpen = openNoticeId === "__first__" ? index === 0 : openNoticeId === notice.id;
                return (
                  <article key={notice.id} className="border-b border-border last:border-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenNoticeId(isOpen ? null : notice.id)}
                      className="flex w-full items-start gap-4 px-6 py-4 sm:py-5 text-left transition-colors hover:bg-muted/40 cursor-pointer"
                    >
                      <span className="font-serif text-lg font-bold text-primary">0{index + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                          {notice.category || "NOTICE"}
                        </span>
                        <span className="mt-0.5 block text-sm sm:text-base font-semibold text-foreground leading-snug">
                          {notice.title}
                        </span>
                      </span>
                      <ChevronDown
                        className={`mt-1 h-4 w-4 shrink-0 text-primary transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="mx-6 border-t border-border pb-4 pt-3">
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            View official regulatory orders, verified schedules, and documentation requirements.
                          </p>
                          <Link
                            href="/notices"
                            className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                          >
                            <span>Download circular document</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. Institutional Story ── */}
      <section className="section-paper">
        <div className="section-grid items-center">
          <div>
            <p className="eyebrow text-primary">A PUBLIC INSTITUTION, FORWARD-LOOKING</p>
            <h2 className="display-title mt-4">Rooted in Bihar.<br /><span>Built for the world.</span></h2>
            <p className="copy mt-6">
              Government Engineering College Kishanganj is working under the Department of Science, Technology & Technical Education and is affiliated with Bihar Engineering University (BEU), Patna. It was established by the Government of Bihar under the “Saat Nishchaya Scheme” with the motive of facilitating the contribution of youth towards economic and social betterment through the development of higher education and strengthening the supply of skilled workers in the state. The institute campus is located in Mahesh Bathana, Kishanganj, on the bank of the River Mahananda. The institute is approved by AICTE, New Delhi.
            </p>
          </div>
          <div className="relative pt-8 lg:pt-0">
            <div
              data-scroll-drop
              className="aspect-[1.28] rounded-[2rem] bg-cover bg-center shadow-2xl"
              style={{ backgroundImage: "url('/campus/library.jpg')" }}
            />
            <div className="absolute -bottom-5 -left-4 rounded-2xl border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground shadow-xl sm:-left-8">
              <Landmark className="mr-2 inline h-5 w-5 text-primary" />
              Kishanganj, Bihar
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. Vision, Mission & About Logo ── */}
      {/* ── 4. Vision, Mission & About Logo ── */}
      <section className="border-t border-border bg-background py-20 text-foreground transition-colors duration-300 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <p className="eyebrow text-primary">OUR COMPASS</p>
          <h2 className="mt-4 max-w-2xl font-serif text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Knowledge in service of society.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            We cultivate technically capable, ethical engineers ready to contribute to their communities and the wider world.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              [
                "01",
                "Our vision",
                "To create engineers who are, intellectually capable, innovative and entrepreneurial professionals, and generates new knowledge for the benefit of society.",
              ],
              [
                "02",
                "Our mission",
                "To create knowledge for the benefit of society through collaborative and individual efforts. To provide students with a comprehensive education while assisting them in developing their professional skills and acquiring the top skills in their fields. Meet the industrial and technological needs of the eastern region of Bihar and be a catalyst of development inclusive of all stakeholders in the country. To raise a generation of empathic engineers working towards making human society more ecologically sustainable.",
              ],
              [
                "03",
                "About logo",
                "The new Government Engineering College Kishanganj logo was created in September 2022 with assistance from college students by Dr. Sandeep Agarwal, Assistant Professor of the Department of Physics, and approved by Dr. Neeraj Kumar, Principal. The vision and mission were included in the design of the new logo. The logo features an open book for book knowledge imparted to students by teachers represented by the traditional Indian oil lamp. Further lamp brightens the student’s understanding of science—the classical atomic description of the atom—symbolized by the exterior engineering gear.",
              ],
            ].map(([n, t, c], i) => (
              <article
                key={t}
                className={`group flex flex-col justify-between rounded-3xl border p-7 sm:p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${
                  i === 1
                    ? "border-primary/40 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent shadow-xs"
                    : "border-border bg-card shadow-xs"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-border/60 pb-4">
                    <span className="font-serif text-2xl font-black text-primary">{n}</span>
                    <span
                      className={`font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        i === 1
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {i === 1 ? "CORE MANDATE" : "PILLAR"}
                    </span>
                  </div>

                  <h3 className="mt-5 font-serif text-2xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                    {t}
                  </h3>

                  <p className="mt-4 text-xs sm:text-sm leading-relaxed text-muted-foreground">
                    {c}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── 5. Campus Ecosystem & Core Infrastructure Pillars ── */}
      <section className="section-paper">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <p className="eyebrow text-primary">CAMPUS ECOSYSTEM & CAPABILITY</p>
          <h2 className="display-title mt-4 max-w-3xl">Engineered for practical mastery.</h2>
          <p className="copy mt-5 max-w-2xl">
            Beyond theoretical coursework, our infrastructure empowers undergraduates through hands-on fabrication, embedded experimentation, and computational research.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {academicPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="group flex min-h-[21rem] flex-col justify-between rounded-3xl border border-border bg-card p-7 shadow-xs transition hover:-translate-y-1 hover:border-primary hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-border pb-4">
                      <span className="icon-tile">
                        <Icon size={22} className="text-primary" />
                      </span>
                      <span className="font-mono text-[11px] font-bold tracking-wider px-2.5 py-1 rounded bg-muted text-muted-foreground border border-border">
                        {pillar.tag}
                      </span>
                    </div>
                    <h3 className="mt-5 font-serif text-2xl font-bold text-foreground group-hover:text-primary transition-colors">
                      {pillar.title}
                    </h3>
                    <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                      {pillar.desc}
                    </p>
                  </div>

                  <Link
                    href={pillar.href}
                    className="mt-6 flex items-center justify-between pt-4 border-t border-border text-primary"
                  >
                    <span className="text-xs font-bold uppercase tracking-wider">{pillar.linkText}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 6. Formal Undergraduate Programs (Authoritative 6 Branches) ── */}
      <section className="section-paper pt-0">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:px-12">
          <div
            data-scroll-drop
            className="min-h-[430px] rounded-[2rem] bg-cover bg-center overflow-hidden relative shadow-md"
            style={{ backgroundImage: "linear-gradient(0deg, rgba(9,22,42,.75), transparent 55%), url('/campus/hero.jpg')" }}
          >
            <div className="flex h-full items-end p-7">
              <div className="rounded-xl bg-[#09162a]/90 border border-white/10 px-5 py-4 text-white backdrop-blur-md">
                <GraduationCap className="mb-2 text-[#e7b64b]" />
                <strong className="block text-lg">Undergraduate education</strong>
                <span className="text-sm text-slate-300">B.Tech · 4 years</span>
              </div>
            </div>
          </div>
          <div className="py-4">
            <p className="eyebrow text-primary">PROGRAMMES</p>
            <h2 className="display-title mt-4">Begin with a strong foundation.</h2>
            <p className="copy mt-5">
              Our B.Tech programs blend enduring fundamentals with the tools and challenges of contemporary engineering.
            </p>
            <div className="mt-7 space-y-1">
              {departments.slice(0, 6).map((d, i) => (
                <Link
                  href={d.href}
                  key={d.id}
                  className="program-row flex items-center p-3 rounded-xl hover:bg-muted/50 transition-colors"
                >
                  <span className="font-serif text-lg font-bold text-primary w-8">0{i + 1}</span>
                  <strong className="text-sm text-foreground flex-1 font-semibold">{d.name}</strong>
                  <span className="text-xs text-muted-foreground font-mono">4 years</span>
                  <ChevronRight className="ml-2 h-4 w-4 text-primary" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 7. Beyond the Classroom ── */}
      <section className="bg-muted/40 border-y border-border py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <p className="eyebrow text-primary">BEYOND THE CLASSROOM</p>
          <h2 className="display-title mt-4 max-w-2xl">Inquiry is where learning comes alive.</h2>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <Story
              href="/campus"
              style="image-story-first"
              label="CAMPUS LIFE"
              title="Spaces that make room for possibility."
              text="Find your people, your questions, and room to build."
              action="Explore campus"
            />
            <Story
              href="/resources"
              style="image-story-second"
              label="RESEARCH"
              title="Ideas into impact."
              text="Labs, projects and resources for curious minds."
              action="Discover resources"
            />
          </div>
        </div>
      </section>

      {/* ── 8. Visual Gallery Marquee ── */}
      <div className="gallery-marquee">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="gallery-marquee-heading">
            <div>
              <p className="eyebrow text-primary">CAMPUS VISUAL SHOWCASE</p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground mt-1">
                Life and spaces along Mahananda.
              </h2>
            </div>
            <Link
              href="/gallery"
              className="editorial-button shrink-0 inline-flex items-center gap-2"
            >
              <span>Explore Gallery</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>

        <div className="gallery-marquee-window">
          <div className="gallery-marquee-track">
            {marqueeCards.map((item, index) => (
              <Link
                key={`${item.title}-${index}`}
                href="/gallery"
                className="group relative h-72 sm:h-80 w-80 sm:w-[26rem] shrink-0 overflow-hidden rounded-3xl bg-slate-900 border border-border/80 shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1 block"
              >
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-105"
                  style={{ backgroundImage: `url('${item.image}')` }}
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-black/25" />

                <div className="relative z-10 p-5 flex items-center justify-between">
                  <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/15 text-white backdrop-blur-md border border-white/20">
                    {item.tag}
                  </span>
                  <div className="h-8 w-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>

                <div className="absolute inset-x-0 bottom-0 z-10 p-6">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block mb-1">
                    {item.category}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold font-serif !text-white leading-snug drop-shadow-sm">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-2 flex items-center gap-1 font-medium group-hover:text-white transition-colors">
                    <span>View campus photography</span>
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── 9. Training & Placement (Seamless, Borderless & Theme-Adaptive) ── */}
      <section className="bg-background py-20 text-foreground transition-colors duration-300 sm:py-28">
        <div className="mx-auto max-w-7xl rounded-[2.5rem] bg-muted/40 px-7 py-12 text-foreground transition-colors duration-300 sm:px-12 sm:py-16 lg:px-16">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="eyebrow text-primary">TRAINING & PLACEMENT</p>
              <h2 className="mt-4 font-serif text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
                Prepared to make an impact.
              </h2>
              <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
                From aptitude training and interviews to recruiter connections, we help students enter their careers with confidence.
              </p>
            </div>
            <div className="divide-y divide-border/40">
              {[
                ["85%", "Placement rate"],
                ["40+", "Recruiting partners"],
                ["6.2 LPA", "Highest package"],
              ].map(([n, l]) => (
                <div key={l} className="flex items-center justify-between py-5 first:pt-0 last:pb-0">
                  <strong className="font-serif text-4xl text-primary">{n}</strong>
                  <span className="text-sm font-medium text-muted-foreground">{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 10. Recruiter Marquee (Career Connections) ── */}
      <RecruiterMarquee />
    </div>
  );
}

function Story({
  href,
  style,
  label,
  title,
  text,
  action,
}: {
  href: string;
  style: string;
  label: string;
  title: string;
  text: string;
  action: string;
}) {
  return (
    <Link href={href} data-scroll-drop className={`image-story ${style}`}>
      <div>
        <span className="eyebrow text-[#e7b64b]">{label}</span>
        <h3>{title}</h3>
        <p>{text}</p>
        <span className="text-link text-[#e7b64b]">
          {action} <ArrowRight className="inline h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
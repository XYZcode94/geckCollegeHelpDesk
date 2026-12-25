"use client";

import React, { useState, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import gsap from "gsap";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Shield,
  ChevronDown,
  ChevronRight,
  Compass,
  Book,
  GraduationCap,
  Landmark,
  Sparkles,
  Wrench,
  Bell,
} from "lucide-react";
import RecruiterMarquee from "@/components/RecruiterMarquee";

export interface DepartmentSummary {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  href: string;
}

export interface NoticeSummary {
  id: string;
  title: string;
  category: string;
  date?: string;
  isImportant?: boolean;
}

interface Props {
  departments: DepartmentSummary[];
  notices: NoticeSummary[];
}

const academicPillars = [
  {
    icon: Book,
    tag: "ADMISSION",
    title: "Admission & Verification Helpdesk",
    desc: "Official institutional instructions for newly allotted candidates, authoritative course fee structures, and prescribed proformas for DRCC Student Credit Card and bank loans.",
    href: "/admission-help",
    linkText: "Admission Desk",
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
    icon: Shield,
    tag: "SAFETY",
    title: "Internal Committee (IC) & Women Safety Cell",
    desc: "Any aggrieved student, faculty member, or staff personnel can submit a written complaint directly to the Chairman / Nodal Officer or any of the committee members listed above within 3 months of the date of incident.",
    href: "/anti-ragging",
    linkText: "Anti-ragging Page",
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
    href: "/resources/curriculum",
    linkText: "Curriculum Schemes",
  },
];

const galleryItems = [
  {
    title: "Central Academic Complex",
    category: "Campus Architecture",
    tag: "Main Administrative Wing",
    image: "/campus/campus.jpg",
  },
  {
    title: "Auditorium Hall",
    category: "Academic Facilities",
    tag: "1,000+ Volumes",
    image: "/campus/hall.jpg",
  },
  {
    title: "Night view",
    category: "campus",
    tag: "Night",
    image: "/campus/night_view.jpg",
  },
  {
    title: "Residential Hostels & Green Lawns",
    category: "Student Life",
    tag: "Boys & Girls Wings",
    image: "/campus/hostel.jpg",
  },
  {
    title: "High Tech Performing workshop",
    category: "Departmental Labs",
    tag: "workshop",
    image: "/campus/workshop.jpg",
  },
  {
    title: "River Mahananda Front Campus",
    category: "Campus Grounds",
    tag: "33+ Acre Eco Grounds",
    image: "/campus/zoomgeck.png",
  },
];

export function LandingClientView({ departments, notices }: Props) {
  const [openNoticeId, setOpenNoticeId] = useState<string | null>("__first__");
  const heroRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!heroRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const context = gsap.context(() => {
      gsap.fromTo(
        ".hero-reveal",
        { y: 38, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, stagger: 0.12, ease: "power3.out", delay: 0.1 }
      );
      gsap.to(".hero-photo", { scale: 1.07, duration: 12, ease: "none", repeat: -1, yoyo: true });
    }, heroRef);
    return () => context.revert();
  }, []);

  const noticeList = notices.length
    ? notices.slice(0, 5)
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
      <section ref={heroRef} className="hero-editorial relative isolate min-h-[560px] sm:min-h-[680px] lg:min-h-[760px] overflow-hidden bg-[#09162a] text-white">
        <Image
          src="/campus/1000007610.jpg"
          alt="Government Engineering College Kishanganj campus"
          fill
          priority
          fetchPriority="high"
          sizes="100vw"
          quality={75}
          className="hero-photo object-cover object-center will-change-transform"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,16,34,.82)_0%,rgba(5,16,34,.72)_55%,rgba(5,16,34,.94)_100%)] sm:bg-[linear-gradient(90deg,rgba(5,16,34,.94)_0%,rgba(5,16,34,.64)_49%,rgba(5,16,34,.18)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#09162a] to-transparent" />

        <div className="relative mx-auto flex min-h-[560px] sm:min-h-[680px] lg:min-h-[760px] max-w-7xl flex-col justify-end px-4 pb-8 pt-20 sm:px-8 sm:pb-10 sm:pt-28 lg:px-12 lg:pt-32">
          <div className="max-w-3xl">
            <p className="hero-reveal eyebrow text-[11px] sm:text-xs text-[#e7b64b]">
              <span className="mr-2 inline-block h-2 w-2 rounded-full bg-current" />
              GOVERNMENT ENGINEERING COLLEGE KISHANGANJ · EST. 2019
            </p>
            <h1 className="hero-reveal mt-4 sm:mt-5 font-serif text-4xl min-[380px]:text-5xl font-semibold leading-[.96] tracking-tight sm:text-7xl lg:text-8xl">
              Engineering<br />with <em className="not-italic text-[#dba637]">purpose.</em>
            </h1>
            <p className="hero-reveal mt-5 sm:mt-7 max-w-xl text-base leading-relaxed text-slate-200 sm:text-xl">
              Government Engineering College Kishanganj is where curiosity becomes capability — and ambitious students build a better Bihar.
            </p>
            <div className="hero-reveal mt-7 sm:mt-8 flex flex-col sm:flex-row flex-wrap gap-3">
              <Link href="/admission-help" className="editorial-button w-full sm:w-auto">
                Admissions 2026 <ArrowRight size={17} />
              </Link>
              <Link href="/departments" className="editorial-button editorial-button-ghost w-full sm:w-auto">
                Explore academics <ArrowUpRight size={17} />
              </Link>
            </div>
          </div>

          <div className="hero-reveal mt-10 sm:mt-14 grid max-w-4xl grid-cols-2 gap-4 border-t border-white/25 pt-5 sm:grid-cols-4">
            {[
              ["2019", "Established"],
              [String(departments.length), "B.Tech branches"],
              ["4 years", "Program duration"],
              ["Bihar", "Built for progress"],
            ].map(([a, b]) => (
              <div key={b}>
                <strong className="font-serif text-2xl sm:text-3xl text-[#e7b64b]">{a}</strong>
                <span className="mt-1 block text-[10px] sm:text-xs uppercase tracking-[.14em] sm:tracking-[.16em] text-slate-300">{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 2. Official Notice Board (Fold 2) ── */}
      <section className="border-b border-border bg-card py-10 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="grid gap-6 sm:gap-8 lg:grid-cols-[.85fr_1.15fr] items-start">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-[11px] sm:text-xs font-bold text-primary">
                <Bell className="h-3.5 w-3.5 shrink-0" />
                <span>OFFICIAL BULLETIN &amp; CIRCULARS</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-foreground tracking-tight">
                Announcements &amp; Directives
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground max-w-md">
                Timely university updates, semester examination datesheets, and counseling guidelines released by the Registrar&apos;s Office.
              </p>
              <div className="pt-1 sm:pt-2">
                <Link
                  href="/notices"
                  className="editorial-button inline-flex items-center gap-2 w-full sm:w-auto"
                >
                  <span>View All Circulars</span>
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-border bg-card shadow-xs">
              {noticeList.map((notice, index) => {
                const isOpen = openNoticeId === "__first__" ? index === 0 : openNoticeId === notice.id;
                return (
                  <article key={notice.id} className="border-b border-border last:border-0">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenNoticeId(isOpen ? null : notice.id)}
                      className="flex min-h-14 w-full items-start gap-3 sm:gap-4 px-4 sm:px-6 py-4 sm:py-5 text-left transition-colors hover:bg-muted/40 cursor-pointer"
                    >
                      <span className="font-serif text-base sm:text-lg font-bold text-primary shrink-0">0{index + 1}</span>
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
                        <div className="mx-4 sm:mx-6 border-t border-border pb-4 pt-3">
                          <p className="text-xs leading-relaxed text-muted-foreground">
                            View official regulatory orders, verified schedules, and documentation requirements.
                          </p>
                          <Link
                            href="/notices"
                            className="mt-2.5 inline-flex min-h-9 items-center gap-1.5 text-xs font-bold text-primary hover:underline"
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
            <p className="copy mt-5 sm:mt-6">
              Government Engineering College Kishanganj operates under the Department of Science, Technology and Technical Education, Government of Bihar, and is affiliated with Bihar Engineering University, Patna. Established under the Saat Nishchaya Scheme, the college expands access to higher technical education in the state. Its permanent campus is located in Mahesh Bathana, Kishanganj, near the Mahananda River. The institute is approved by AICTE, New Delhi.
            </p>
          </div>
          <div className="relative pt-2 sm:pt-6 lg:pt-0">
            <div
              data-scroll-drop
              className="relative aspect-[1.28] overflow-hidden rounded-2xl sm:rounded-[2rem] bg-muted shadow-2xl"
            >
              <Image
                src="/campus/background.png"
                alt="GEC Kishanganj permanent campus near Mahananda River"
                fill
                sizes="(max-width: 800px) 100vw, 50vw"
                quality={75}
                loading="lazy"
                className="object-cover object-center"
              />
            </div>
            <div className="mt-3 sm:mt-0 sm:absolute sm:-bottom-5 sm:-left-4 lg:-left-8 inline-flex items-center rounded-2xl border border-border bg-card px-4 sm:px-5 py-2.5 sm:py-3 text-xs sm:text-sm font-semibold text-foreground shadow-lg sm:shadow-xl">
              <Landmark className="mr-2 inline h-4 w-4 sm:h-5 sm:w-5 text-primary shrink-0" />
              Kishanganj, Bihar
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. Vision, Mission & About Logo ── */}
      <section className="border-t border-border bg-background py-14 text-foreground transition-colors duration-300 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <p className="eyebrow text-primary">OUR COMPASS</p>
          <h2 className="mt-3 sm:mt-4 max-w-2xl font-serif text-3xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Knowledge in service of society.
          </h2>
          <p className="mt-4 sm:mt-5 max-w-xl text-sm sm:text-lg leading-relaxed text-muted-foreground">
            We cultivate technically capable, ethical engineers ready to contribute to their communities and the wider world.
          </p>

          <div className="mt-8 sm:mt-12 grid gap-5 sm:gap-6 md:grid-cols-3">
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
                "The college logo was created in September 2022 with creative assistance from college students and Dr. Sandeep Agarwal, an Assistant Professor in the Department of Basic Sciences & Humanities. It was approved by Dr. Neeraj Kumar, Principal. The design incorporates the college’s vision and mission and features an open book, a traditional Indian oil lamp, and an engineering gear.",
              ],
            ].map(([n, t, c], i) => (
              <article
                key={t}
                className={`group flex flex-col justify-between rounded-2xl sm:rounded-3xl border p-5 sm:p-8 transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-lg ${
                  i === 1
                    ? "border-primary/40 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent shadow-xs"
                    : "border-border bg-card shadow-xs"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between border-b border-border/60 pb-3.5 sm:pb-4">
                    <span className="font-serif text-xl sm:text-2xl font-black text-primary">{n}</span>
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

                  <h3 className="mt-4 sm:mt-5 font-serif text-xl sm:text-2xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary">
                    {t}
                  </h3>

                  <p className="mt-3 sm:mt-4 text-xs sm:text-sm leading-relaxed text-muted-foreground">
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
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <p className="eyebrow text-primary">CAMPUS ECOSYSTEM &amp; CAPABILITY</p>
          <h2 className="display-title mt-3 sm:mt-4 max-w-3xl">Engineered for practical mastery.</h2>
          <p className="copy mt-4 sm:mt-5 max-w-2xl">
            Beyond theoretical coursework, our infrastructure empowers undergraduates through hands-on fabrication, embedded experimentation, and computational research.
          </p>

          <div className="mt-8 sm:mt-12 grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {academicPillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="group flex min-h-0 sm:min-h-[21rem] flex-col justify-between rounded-2xl sm:rounded-3xl border border-border bg-card p-5 sm:p-7 shadow-xs transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:border-primary/60 hover:shadow-lg"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-border pb-3.5 sm:pb-4">
                      <span className="icon-tile transition-transform duration-200 group-hover:scale-105">
                        <Icon size={22} className="text-primary" />
                      </span>
                      <span className="font-mono text-[11px] font-bold tracking-wider px-2.5 py-1 rounded bg-muted text-muted-foreground border border-border">
                        {pillar.tag}
                      </span>
                    </div>
                    <h3 className="mt-4 sm:mt-5 font-serif text-xl sm:text-2xl font-bold text-foreground group-hover:text-primary transition-colors">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 sm:mt-2.5 text-xs sm:text-sm leading-relaxed text-muted-foreground">
                      {pillar.desc}
                    </p>
                  </div>

                  <Link
                    href={pillar.href}
                    className="mt-5 sm:mt-6 flex min-h-11 items-center justify-between pt-3.5 sm:pt-4 border-t border-border text-primary"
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

      {/* ── 6. All Undergraduate Programs (Dynamically Renders All DB Departments) ── */}
      <section className="section-paper pt-0">
        <div className="mx-auto grid max-w-7xl gap-8 sm:gap-10 px-4 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:px-12">
          <div
            data-scroll-drop
            className="min-h-[260px] sm:min-h-[380px] lg:min-h-[430px] rounded-2xl sm:rounded-[2rem] overflow-hidden relative shadow-md bg-[#09162a]"
          >
            <Image
              src="/campus/1000146704.jpg"
              alt="Undergraduate engineering building at GEC Kishanganj"
              fill
              sizes="(max-width: 1024px) 100vw, 45vw"
              quality={75}
              loading="lazy"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(9,22,42,.75),transparent_55%)]" />
            <div className="relative z-10 flex h-full min-h-[260px] sm:min-h-[380px] lg:min-h-[430px] items-end p-5 sm:p-7">
              <div className="rounded-xl bg-[#09162a]/90 border border-white/10 px-4 sm:px-5 py-3.5 sm:py-4 text-white backdrop-blur-md">
                <GraduationCap className="mb-2 text-[#e7b64b]" />
                <strong className="block text-base sm:text-lg">Undergraduate education</strong>
                <span className="text-xs sm:text-sm text-slate-300">B.Tech · 4 years</span>
              </div>
            </div>
          </div>
          <div className="py-2 sm:py-4">
            <p className="eyebrow text-primary">PROGRAMMES</p>
            <h2 className="display-title mt-3 sm:mt-4">Begin with a strong foundation.</h2>
            <p className="copy mt-4 sm:mt-5">
              The B.Tech programs combine engineering fundamentals with current technical coursework and practical learning.
            </p>
            <div className="mt-6 sm:mt-7 space-y-1">
              {departments.map((d, i) => (
                <Link
                  href={d.href}
                  key={d.id || d.code}
                  className="program-row flex min-h-12 items-center p-3 rounded-xl hover:bg-muted/50 transition-colors"
                >
                  <span className="font-serif text-base sm:text-lg font-bold text-primary w-8 shrink-0">
                    {i + 1 < 10 ? `0${i + 1}` : i + 1}
                  </span>
                  <strong className="text-sm text-foreground flex-1 min-w-0 font-semibold pr-2">{d.name}</strong>
                  <span className="text-xs text-muted-foreground font-mono shrink-0">4 yrs</span>
                  <ChevronRight className="ml-2 h-4 w-4 text-primary shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 7. Beyond the Classroom ── */}
      <section className="bg-muted/40 border-y border-border py-14 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <p className="eyebrow text-primary">BEYOND THE CLASSROOM</p>
          <h2 className="display-title mt-3 sm:mt-4 max-w-2xl">Inquiry is where learning comes alive.</h2>
          <div className="mt-8 sm:mt-12 grid gap-5 sm:gap-6 md:grid-cols-2">
            <Story
              href="/campus"
              image="/campus/campus_night.jpg"
              imageAlt="GEC Kishanganj campus illuminated at night"
              label="CAMPUS LIFE"
              title="Spaces that make room for possibility."
              text="Find your people, your questions, and room to build."
              action="Explore campus"
            />
            <Story
              href="/resources"
              image="/campus/academic.jpg"
              imageAlt="GEC Kishanganj academic block and laboratories"
              label="ACADEMIC"
              title="Ideas into impact."
              text="Labs, projects and resources for curious minds."
              action="Discover Academic"
            />
          </div>
        </div>
      </section>

      {/* ── 8. Visual Gallery Marquee ── */}
      <div className="gallery-marquee">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12">
          <div className="gallery-marquee-heading">
            <div>
              <p className="eyebrow text-primary">CAMPUS VISUAL SHOWCASE</p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-foreground mt-1">
                Life and spaces along Mahananda.
              </h2>
            </div>
            <Link
              href="/gallery"
              className="editorial-button shrink-0 inline-flex items-center gap-2 w-full sm:w-auto"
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
                className="group relative h-64 sm:h-80 w-[17rem] sm:w-[22rem] lg:w-[26rem] shrink-0 overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-900 border border-border/80 shadow-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1 block"
              >
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="(max-width: 640px) 272px, (max-width: 1024px) 352px, 416px"
                  quality={65}
                  loading="lazy"
                  className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-black/25" />

                <div className="relative z-10 p-4 sm:p-5 flex items-center justify-between">
                  <span className="inline-block text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/15 text-white backdrop-blur-md border border-white/20">
                    {item.tag}
                  </span>
                  <div className="h-8 w-8 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                    <ArrowUpRight className="h-4 w-4" />
                  </div>
                </div>

                <div className="absolute inset-x-0 bottom-0 z-10 p-5 sm:p-6">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block mb-1">
                    {item.category}
                  </span>
                  <h3 className="text-base sm:text-xl font-bold font-serif !text-white leading-snug drop-shadow-sm">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-300 mt-1.5 sm:mt-2 flex items-center gap-1 font-medium group-hover:text-white transition-colors">
                    <span>View campus photography</span>
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* ── 9. Training & Placement ── */}
      <section className="bg-background py-14 text-foreground transition-colors duration-300 sm:py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl rounded-2xl sm:rounded-[2.5rem] bg-muted/40 px-5 py-8 text-foreground transition-colors duration-300 sm:px-12 sm:py-16 lg:px-16">
          <div className="grid gap-8 sm:gap-12 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="eyebrow text-primary">TRAINING &amp; PLACEMENT</p>
              <h2 className="mt-3 sm:mt-4 font-serif text-3xl font-semibold leading-tight text-foreground sm:text-5xl">
                Prepared to make an impact.
              </h2>
              <p className="mt-4 sm:mt-5 max-w-md text-sm sm:text-lg leading-relaxed text-muted-foreground">
                From aptitude training and interviews to recruiter connections, we help students enter their careers with confidence.
              </p>
            </div>
            <div className="divide-y divide-border/40">
              {[
                ["22%", "Placement rate"],
                ["10+", "Recruiting partners"],
                ["6.2 LPA", "Highest package"],
              ].map(([n, l]) => (
                <div key={l} className="flex items-center justify-between gap-3 py-4 sm:py-5 first:pt-0 last:pb-0">
                  <strong className="font-serif text-3xl sm:text-4xl text-primary shrink-0">{n}</strong>
                  <span className="text-xs sm:text-sm font-medium text-muted-foreground text-right">{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── 10. Recruiter Marquee ── */}
      <RecruiterMarquee />
    </div>
  );
}

function Story({
  href,
  image,
  imageAlt,
  label,
  title,
  text,
  action,
}: {
  href: string;
  image: string;
  imageAlt: string;
  label: string;
  title: string;
  text: string;
  action: string;
}) {
  return (
    <Link href={href} data-scroll-drop className="image-story bg-[#09162a]">
      <Image
        src={image}
        alt={imageAlt}
        fill
        sizes="(max-width: 768px) 100vw, 50vw"
        quality={75}
        loading="lazy"
        className="object-cover object-center z-0"
      />
      <div className="relative z-10">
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
"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, Terminal, Code2 } from "lucide-react";

interface Developer {
  name: string;
  department: string;
  role: string;
  img: string;
  reg: string;
  insta: string;
  linkedin: string;
  Email: string;
  GitHub: string;
}

const developerData: Developer[] = [
  {
    name: "Prem Prakash",
    department: "CSE (AI & ML)",
    role: "Lead Frontend Engineer & Architect",
    img: "/Prem.jpg",
    reg: "24157142024",
    insta: "https://www.instagram.com/premprakash_94",
    linkedin: "https://www.linkedin.com/in/prem-prakash-2bb94b358/",
    Email: "premprakshjkp@gmail.com",
    GitHub: "https://github.com/XYZcode94",
  },
];

function DeveloperCard({ dev }: { dev: Developer }) {
  const cardRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (animationRef.current) cancelAnimationFrame(animationRef.current);
    animationRef.current = requestAnimationFrame(() => {
      const card = cardRef.current;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -12;
      const rotateY = ((x - centerX) / centerX) * 12;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      card.style.boxShadow = `${-rotateY * 2}px ${rotateX * 2}px 32px rgba(0, 0, 0, 0.18)`;
    });
  };

  const handleMouseLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transition = "transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.5s ease";
    card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg)";
    card.style.boxShadow = "0 10px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.05)";
    setTimeout(() => {
      if (card) card.style.transition = "";
    }, 500);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-[22rem]">
      {/* 3D Institutional Pass Card */}
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative w-full rounded-3xl border border-border bg-card shadow-lg overflow-hidden flex flex-col items-center select-none pt-7 transition-colors"
        style={{
          transformStyle: "preserve-3d",
          willChange: "transform",
        }}
      >
        {/* Card Header Top Badge */}
        <div className="w-full px-6 flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-muted-foreground border-b border-border/60 pb-3">
          <span>GEC KISHANGANJ</span>
          <span className="text-primary font-bold">TECH DIVISION</span>
        </div>

        {/* Circular Avatar Frame */}
        <div className="w-28 h-28 shrink-0 rounded-full overflow-hidden mt-6 border-2 border-primary/40 p-1 shadow-md bg-card z-10 relative">
          <div className="w-full h-full rounded-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={dev.img}
              alt={dev.name}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  dev.name
                )}&background=e9680b&color=fff&size=256`;
              }}
            />
          </div>
        </div>

        {/* Identity Details */}
        <div className="px-6 pt-5 pb-2 text-center w-full flex flex-col items-center">
          <h3 className="font-serif text-2xl font-bold tracking-tight text-foreground">
            {dev.name}
          </h3>

          <p className="text-xs font-medium text-muted-foreground mt-0.5">
            {dev.role}
          </p>

          <span className="mt-2.5 text-[11px] font-bold uppercase tracking-wider text-primary px-3 py-0.5 rounded-full bg-primary/10 border border-primary/20">
            {dev.department}
          </span>

          <p className="font-mono text-[11px] text-muted-foreground mt-3">
            University Reg: <span className="font-bold text-foreground">{dev.reg}</span>
          </p>

          {/* Social Links */}
          <div className="flex items-center justify-center gap-2 mt-6 mb-3">
            <a
              href={dev.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-primary transition-all rounded-xl hover:bg-muted"
              title="LinkedIn"
              aria-label="LinkedIn"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 448 512">
                <path d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z" />
              </svg>
            </a>

            <a
              href={dev.GitHub}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-foreground transition-all rounded-xl hover:bg-muted"
              title="GitHub"
              aria-label="GitHub"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 496 512">
                <path d="M165.9 397.4c0 2-2.3 3.6-5.2 3.6-3.3.3-5.6-1.3-5.6-3.6 0-2 2.3-3.6 5.2-3.6 3-.3 5.6 1.3 5.6 3.6zm-31.1-4.5c-.7 2 1.3 4.3 4.3 4.9 2.6 1 5.6 0 6.2-2s-1.3-4.3-4.3-5.2c-2.6-.7-5.5.3-6.2 2.3zm44.2-1.7c-2.9.7-4.9 2.6-4.6 4.9.3 2 2.9 3.3 5.9 2.6 2.9-.7 4.9-2.6 4.6-4.6-.3-1.9-3-3.2-5.9-2.9zM244.8 8C106.1 8 0 113.3 0 252c0 110.9 69.8 205.8 169.5 239.2 12.8 2.3 17.3-5.6 17.3-12.1 0-6.2-.3-40.4-.3-61.4 0 0-70 15-84.7-29.8 0 0-11.4-29.1-27.8-36.6 0 0-22.9-15.7 1.6-15.4 0 0 24.9 2 38.6 25.8 21.9 38.6 58.6 27.5 72.9 20.9 2.3-16 8.8-27.1 16-33.7-55.9-6.2-112.3-14.3-112.3-110.5 0-27.5 7.6-41.3 23.6-58.9-2.6-6.5-11.1-33.3 2.6-67.9 20.9-6.5 69 27 69 27 20-5.6 41.5-8.5 62.8-8.5s42.8 2.9 62.8 8.5c0 0 48.1-33.6 69-27 13.7 34.7 5.2 61.4 2.6 67.9 16 17.7 25.8 31.5 25.8 58.9 0 96.5-58.9 104.2-114.8 110.5 9.2 7.9 17 22.9 17 46.4 0 33.7-.3 75.4-.3 83.6 0 6.5 4.6 14.4 17.3 12.1C428.2 457.8 496 362.9 496 252 496 113.3 383.5 8 244.8 8zM97.2 352.9c-1.3 1-1 3.3.7 5.2 1.6 1.6 3.9 2.3 5.2 1 1.3-1 1-3.3-.7-5.2-1.6-1.6-3.9-2.3-5.2-1zm-10.8-8.1c-.7 1.3.3 2.9 2.3 3.9 1.6 1 3.6.7 4.3-.7.7-1.3-.3-2.9-2.3-3.9-2-.6-3.6-.3-4.3.7zm32.4 35.6c-1.6 1.3-1 4.3 1.3 6.2 2.3 2.3 5.2 2.6 6.5 1 1.3-1.3.7-4.3-1.3-6.2-2.2-2.3-5.2-2.6-6.5-1zm-11.4-14.7c-1.6 1-1.6 3.6 0 5.9 1.6 2.3 4.3 3.3 5.6 2.3 1.6-1.3 1.6-3.9 0-6.2-1.4-2.3-4-3.3-5.6-2z" />
              </svg>
            </a>

            <a
              href={`mailto:${dev.Email}`}
              className="flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-primary transition-all rounded-xl hover:bg-muted"
              title="Email Developer"
              aria-label="Email Developer"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 512 512">
                <path d="M502.3 190.8c3.9-3.1 9.7-.2 9.7 4.7V423c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V195.5c0-4.9 5.8-7.8 9.7-4.7C23 207.4 71.8 248 219.3 355c10.9 7.9 32.9 26.3 54.7 26.3s43.8-18.4 54.7-26.3c147.4-107 196.2-147.6 173.6-164.2zM256 320c11.6 0 34.1-17.2 44.1-24.3 152.3-110.6 163.9-120.5 187.8-138.1 5.8-4.3 9.1-11 9.1-18V88c0-26.5-21.5-48-48-48H63c-26.5 0-48 21.5-48 48v51.6c0 7 3.3 13.7 9.1 18 23.9 17.6 35.5 27.5 187.8 138.1 10.1 7.2 32.6 24.3 44.1 24.3z" />
              </svg>
            </a>

            <a
              href={dev.insta}
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-11 w-11 items-center justify-center text-muted-foreground hover:text-primary transition-all rounded-xl hover:bg-muted"
              title="Instagram"
              aria-label="Instagram"
            >
              <svg className="h-4 w-4 fill-current" viewBox="0 0 448 512">
                <path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Card Barcode Footer */}
        <div className="w-full py-3.5 bg-muted/40 border-t border-border flex flex-col items-center justify-center gap-1 mt-3">
          <div className="flex gap-1 items-center opacity-60">
            {Array.from({ length: 24 }).map((_, i) => (
              <div
                key={i}
                className="bg-foreground"
                style={{
                  width: i % 3 === 0 ? "2.5px" : "1px",
                  height: "14px",
                }}
              />
            ))}
          </div>
          <span className="font-mono text-[8px] uppercase tracking-widest text-muted-foreground mt-0.5">
            AUTH // GECK-PORTAL-DEV // {dev.reg}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function DeveloperPage() {
  return (
    <div className="min-h-screen bg-background text-foreground pb-24 transition-colors duration-300">
      {/* ── 1. Editorial Header Banner ── */}
      <section className="relative border-b border-border bg-card/60 backdrop-blur-md py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 relative z-10">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 text-xs font-bold uppercase tracking-wider text-primary hover:underline transition-colors mb-4 group"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Return to Homepage</span>
          </Link>

          <div className="flex items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-0.5 text-xs font-bold text-primary tracking-wide uppercase">
              <Sparkles className="h-3 w-3" />
              <span>COLLEGIATE PORTAL CREATORS</span>
            </span>
            <span className="text-xs text-muted-foreground hidden sm:inline">
              · Official Engineering Team
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-foreground leading-tight">
            Engineering Team
          </h1>

          <p className="mt-4 max-w-3xl text-sm sm:text-base leading-relaxed text-muted-foreground">
            Architected and engineered by students at Government Engineering College Kishanganj to unify institutional circulars, academic operations, student portals, and visual records.
          </p>
        </div>
      </section>

      {/* ── 2. Developer Card Showcase ── */}
      <main className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-12 pt-10 sm:pt-14">
        <div className="flex flex-wrap items-center justify-center gap-12">
          {developerData.map((dev) => (
            <DeveloperCard key={dev.reg} dev={dev} />
          ))}
        </div>
      </main>
    </div>
  );
}
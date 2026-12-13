"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ChevronDown,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
} from "lucide-react";
import VisitorCounter from "@/components/VisitorCounter";

/* =========================================================
   FOOTER DATA
========================================================= */

const exploreLinks = [
  ["Academics", "/departments"],
  ["Campus Life", "/campus"],
  ["Photo Gallery", "/gallery"],
  ["Research & Resources", "/resources"],
  ["Official Notices", "/notices"],
] as const;

const supportLinks = [
  ["Admissions 2026", "/admission-help"],
  ["Download Android App", "/download"],
  ["Training & Placement", "/training-placement"],
  ["Exam Results", "/result"],
  ["Student Portal", "/student/login"],
  ["Student Help Desk", "/student-helpdesk"],
  ["Contact & Helplines", "/contact"],
] as const;

/* =========================================================
   MAIN FOOTER
========================================================= */

export const Footer = () => {
  return (
    <footer
      className="
        group/footer
        relative
        w-full
        overflow-hidden
        border-t
        border-border
        bg-card
        dark:bg-[#000000]
        text-card-foreground
        text-sm
        transition-colors
      "
    >
      {/* =====================================================
          EMERGENCY RIBBON
      ===================================================== */}

      <div
        className="
          relative
          z-30
          border-b
          border-primary/10
          bg-primary/10
        "
      >
        <div
          className="
            mx-auto
            flex
            max-w-7xl
            flex-col
            items-center
            justify-center
            gap-2
            px-4
            py-3
            text-center
            sm:flex-row
            sm:justify-between
            sm:gap-4
            sm:px-6
            sm:text-left
            lg:px-8
            xl:px-12
          "
        >
          <p
            className="
              flex
              flex-wrap
              items-center
              justify-center
              gap-x-2
              gap-y-1
              text-xs
              font-semibold
              text-foreground
              sm:justify-start
            "
          >
            <PhoneCall className="h-4 w-4 shrink-0 text-primary" />

            <span>24/7 Campus Emergency Desk</span>

            <span className="font-bold text-primary">
              1800-001-9911
            </span>
          </p>

          <Link
            href="/student-helpdesk"
            className="
              inline-flex
              shrink-0
              items-center
              gap-1
              text-xs
              font-bold
              text-primary
              transition-all
              hover:gap-2
              hover:underline
            "
          >
            Student Help Desk

            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* =====================================================
          MAIN FOOTER AREA
      ===================================================== */}

      <div className="relative isolate overflow-hidden">
        {/* ===================================================
            MONUMENT IMAGE (FIXED RESPONSIVE BASELINE LAYER)
        =================================================== */}

        <div
          className="
            pointer-events-none
            absolute
            inset-x-0
            bottom-0
            z-0
            h-24
            w-full
            select-none
            overflow-hidden
            sm:h-32
            md:h-40
            lg:h-48
          "
          aria-hidden="true"
        >
          <div className="relative h-full w-full">
            <Image
              src="/footer-monument.png"
              alt=""
              fill
              sizes="100vw"
              priority={false}
              className="
                object-cover
                object-bottom
                opacity-45
                contrast-125
                brightness-90
                transition-all
                duration-500
                dark:opacity-55
                dark:invert
                dark:brightness-125
                dark:contrast-150
              "
              style={{
                imageRendering: "-webkit-optimize-contrast",
              }}
            />
          </div>
        </div>

        {/* ===================================================
            MAIN CONTENT
        =================================================== */}

        <div className="relative z-10">
          <div
            className="
              mx-auto
              grid
              max-w-7xl
              grid-cols-1
              gap-x-8
              gap-y-10
              px-4
              pt-10
              pb-28
              sm:px-6
              sm:pt-12
              sm:pb-32
              md:grid-cols-2
              md:gap-x-10
              md:gap-y-12
              md:pb-40
              lg:grid-cols-[1.5fr_1fr_1fr]
              lg:gap-x-12
              lg:gap-y-10
              lg:pb-44
              xl:gap-x-16
              xl:px-12
            "
          >
            {/* =================================================
                COLLEGE IDENTITY
            ================================================= */}

            <div className="min-w-0 md:col-span-2 lg:col-span-1">
              {/* LOGO */}

              <Link
                href="/"
                className="
                  group
                  inline-flex
                  max-w-full
                  items-center
                  gap-3
                "
              >
                <div
                  className="
                    flex
                    h-11
                    w-11
                    shrink-0
                    items-center
                    justify-center
                    rounded-2xl
                    border
                    border-border
                    bg-background
                    p-1.5
                    shadow-xs
                    transition-all
                    duration-300
                    group-hover:border-primary/40
                    group-hover:shadow-md
                    sm:h-12
                    sm:w-12
                  "
                >
                  <Image
                    src="/logo.png"
                    width={36}
                    height={36}
                    alt="GEC Kishanganj logo"
                    className="
                      h-8
                      w-8
                      object-contain
                      sm:h-9
                      sm:w-9
                    "
                  />
                </div>

                <span className="min-w-0">
                  <strong
                    className="
                      block
                      truncate
                      font-serif
                      text-base
                      font-semibold
                      leading-tight
                      text-foreground
                      sm:text-lg
                    "
                  >
                    GEC Kishanganj
                  </strong>

                  <span
                    className="
                      mt-1
                      block
                      text-[9px]
                      font-bold
                      uppercase
                      tracking-[0.11em]
                      text-muted-foreground
                      sm:text-[10px]
                      sm:tracking-[0.13em]
                    "
                  >
                    Government Engineering College
                  </span>
                </span>
              </Link>

              {/* DESCRIPTION */}

              <p
                className="
                  mt-5
                  max-w-xl
                  text-xs
                  leading-relaxed
                  text-muted-foreground
                  sm:text-sm
                "
              >
                Affiliated with Bihar Engineering University
                (BEU), Patna, approved by AICTE, New Delhi.
                Dedicated to technical excellence and cultivating
                ethical engineers for Bihar and beyond.
              </p>

              {/* =================================================
                  CONTACT
              ================================================= */}

              <div
                className="
                  mt-6
                  space-y-3
                  text-xs
                  text-muted-foreground
                  sm:mt-7
                "
              >
                {/* ADDRESS */}

                <p className="flex items-start gap-2.5">
                  <MapPin
                    className="
                      mt-0.5
                      h-4
                      w-4
                      shrink-0
                      text-primary
                    "
                  />

                  <span>
                    Mahesh Bathana, Kishanganj, Bihar — 855107
                  </span>
                </p>

                {/* PHONE */}

                <p className="flex items-start gap-2.5">
                  <Phone
                    className="
                      mt-0.5
                      h-4
                      w-4
                      shrink-0
                      text-primary
                    "
                  />

                  <span>
                    Call us:{" "}
                    <a
                      href="tel:9570872406"
                      className="
                        font-semibold
                        text-foreground
                        transition-colors
                        hover:text-primary
                      "
                    >
                      +91 95708 72406
                    </a>{" "}
                    <span className="text-[11px]">
                      (Admission)
                    </span>
                  </span>
                </p>

                {/* EMAILS */}

                <div className="flex items-start gap-2.5">
                  <Mail
                    className="
                      mt-0.5
                      h-4
                      w-4
                      shrink-0
                      text-primary
                    "
                  />

                  <div className="min-w-0 space-y-1.5">
                    <div>
                      <a
                        href="mailto:geckishanganj@gmail.com"
                        className="
                          break-all
                          sm:break-words
                          font-medium
                          text-foreground
                          transition-colors
                          hover:text-primary
                        "
                      >
                        geckishanganj@gmail.com
                      </a>{" "}
                      <span className="text-[11px]">
                        (Principal)
                      </span>
                    </div>

                    <div>
                      <a
                        href="mailto:geck.tpo@gmail.com"
                        className="
                          break-all
                          sm:break-words
                          font-medium
                          text-foreground
                          transition-colors
                          hover:text-primary
                        "
                      >
                        geck.tpo@gmail.com
                      </a>{" "}
                      <span className="text-[11px]">
                        (TPO)
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* =================================================
                  SOCIAL LINKS
              ================================================= */}

              <div
                className="
                  mt-7
                  flex
                  flex-wrap
                  items-center
                  gap-3
                "
              >
                <span
                  className="
                    text-[10px]
                    font-semibold
                    uppercase
                    tracking-wider
                    text-muted-foreground
                    sm:text-xs
                  "
                >
                  Find us on:
                </span>

                <div className="flex items-center gap-2">
                  {/* X */}

                  <a
                    href="https://twitter.com/GECKishanganj"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Twitter / X"
                    className="
                      flex
                      h-11
                      w-11
                      sm:h-9
                      sm:w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      border
                      border-border
                      bg-background
                      text-foreground
                      transition-all
                      duration-200
                      hover:-translate-y-0.5
                      hover:border-primary
                      hover:text-primary
                    "
                  >
                    <svg
                      className="h-3.5 w-3.5 fill-current"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                    </svg>
                  </a>

                  {/* FACEBOOK */}

                  <a
                    href="https://www.facebook.com/107192218761604"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="
                      flex
                      h-11
                      w-11
                      sm:h-9
                      sm:w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      border
                      border-border
                      bg-background
                      text-foreground
                      transition-all
                      duration-200
                      hover:-translate-y-0.5
                      hover:border-primary
                      hover:text-primary
                    "
                  >
                    <svg
                      className="h-3.5 w-3.5 fill-current"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.82 0-1.666.28-1.666 1.369v2.611h3.702l-.571 3.667h-3.131v7.98h-5.438z" />
                    </svg>
                  </a>

                  {/* INSTAGRAM */}

                  <a
                    href="https://www.instagram.com/geckishanganj/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="
                      flex
                      h-11
                      w-11
                      sm:h-9
                      sm:w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      border
                      border-border
                      bg-background
                      text-foreground
                      transition-all
                      duration-200
                      hover:-translate-y-0.5
                      hover:border-primary
                      hover:text-primary
                    "
                  >
                    <svg
                      className="h-3.5 w-3.5 fill-current"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                    </svg>
                  </a>

                  <a
                    href="https://www.youtube.com/@geckishanganj_official"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="
                      flex
                      h-11
                      w-11
                      sm:h-9
                      sm:w-9
                      shrink-0
                      items-center
                      justify-center
                      rounded-lg
                      border
                      border-border
                      bg-background
                      text-foreground
                      transition-all
                      duration-200
                      hover:-translate-y-0.5
                      hover:border-primary
                      hover:text-primary
                    "
                  >
                    <svg
                      className="h-3.5 w-3.5 fill-current"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path d="M23.498 6.186a2.994 2.994 0 0 0-2.107-2.12C19.533 3.55 12 3.55 12 3.55s-7.533 0-9.391.516a2.994 2.994 0 0 0-2.107 2.12C0 8.056 0 12 0 12s0 3.944.502 5.814a2.994 2.994 0 0 0 2.107 2.12C4.467 20.45 12 20.45 12 20.45s7.533 0 9.391-.516a2.994 2.994 0 0 0 2.107-2.12C24 15.944 24 12 24 12s0-3.944-.502-5.814ZM9.6 15.55v-7.1l6.3 3.55-6.3 3.55Z" />
                    </svg>
                  </a>
                </div>
              </div>
            </div>

            {/* =================================================
                EXPLORE CAMPUS
            ================================================= */}

            <FooterLinks
              title="Explore Campus"
              links={exploreLinks}
            />

            {/* =================================================
                SUPPORT & PORTALS
            ================================================= */}

            <FooterLinks
              title="Support & Portals"
              links={supportLinks}
            />
          </div>
        </div>
      </div>

      {/* =====================================================
          BOTTOM SUB-FOOTER
      ===================================================== */}

      <div
        className="
          relative
          z-30
          border-t
          border-border
          bg-background
          dark:bg-[#080807]
        "
      >
        <div
          className="
            mx-auto
            flex
            max-w-7xl
            flex-col
            gap-3
            px-4
            py-4
            text-[10px]
            text-muted-foreground
            sm:px-6
            sm:text-[11px]
            md:flex-row
            md:items-center
            md:justify-between
            lg:px-8
            xl:px-12
          "
        >
          <span className="leading-relaxed">
            © 2026 Government Engineering College Kishanganj.
            All rights reserved.
          </span>

          <div
            className="
              flex
              flex-wrap
              items-center
              gap-x-3
              gap-y-2
              sm:gap-x-4
            "
          >
            <VisitorCounter />

            <span
              aria-hidden="true"
              className="hidden text-border sm:inline"
            >
              •
            </span>

            <span>AICTE Approved</span>

            <span>BEU Patna Affiliated</span>

            <Link
              href="/developer"
              className="
                font-bold
                text-primary
                transition-colors
                hover:underline
              "
            >
              Engineering Team
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

/* =========================================================
   FOOTER LINKS
========================================================= */

function FooterLinks({
  title,
  links,
}: {
  title: string;
  links: readonly (readonly [string, string])[];
}) {
  return (
    <details
      className="
        footer-links
        group
        relative
        z-20
        min-w-0
      "
      open
    >
      <summary
        className="
          mb-2
          flex
          min-h-11
          md:min-h-0
          cursor-pointer
          list-none
          items-center
          justify-between
          font-serif
          text-xs
          font-bold
          uppercase
          tracking-wider
          text-foreground
          md:mb-3
          md:cursor-default
          md:pointer-events-none
          [&::-webkit-details-marker]:hidden
        "
      >
        <span>{title}</span>

        <ChevronDown
          className="
            h-4
            w-4
            text-muted-foreground
            transition-transform
            duration-200
            group-open:rotate-180
            md:hidden
          "
        />
      </summary>

      <div
        className="
          relative
          z-20
          flex
          flex-col
          gap-1
          md:gap-2.5
        "
      >
        {links.map(([label, href]) => (
          <Link
            key={href}
            href={href}
            className="
              group/link
              relative
              z-20
              flex
              min-h-11
              md:min-h-0
              min-w-0
              items-center
              justify-between
              gap-3
              py-1.5
              md:py-0
              text-xs
              text-muted-foreground
              transition-colors
              hover:text-primary
            "
          >
            <span className="min-w-0 truncate pr-2">
              {label}
            </span>

            <ArrowRight
              className="
                h-3.5
                w-3.5
                shrink-0
                opacity-60
                transition-all
                duration-200
                group-hover/link:-rotate-45
                group-hover/link:opacity-100
              "
            />
          </Link>
        ))}
      </div>
    </details>
  );
}

export default Footer;
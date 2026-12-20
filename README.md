<div align="center">

<img src="public/logo.png" alt="GEC Kishanganj Logo" width="96" />

# GEC Kishanganj — Digital Campus Portal

**One official platform for everything at Government Engineering College, Kishanganj (Bihar).**

[![Live Site](https://img.shields.io/badge/Live-geckcollegehelpdesk.vercel.app-e9680b?style=for-the-badge)](https://geckcollegehelpdesk.vercel.app/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-PostgreSQL-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)

[Visit Live Portal](https://geckcollegehelpdesk.vercel.app/) &nbsp;•&nbsp; [Report an Issue](https://github.com/XYZcode94/geckCollegeHelpDesk/issues) &nbsp;•&nbsp; [Android App Page](https://geckcollegehelpdesk.vercel.app/download)

</div>

---

## What Is This?

**GEC Kishanganj Digital Campus Portal** is the official website and campus helpdesk for **Government Engineering College, Kishanganj** (Mahesh Bathna, Bihar — Est. 2019, affiliated to BEU Patna & AICTE approved).

Instead of juggling separate notice boards, PDF links, WhatsApp forwards, and paper forms, everything lives in **one fast, mobile-friendly website**.

---

## Why Was It Built?

In a growing engineering college, students and staff run into the same everyday problems:

- **Missed notices** — Circulars get buried in chat groups instead of sitting in one trusted place.
- **Scattered study material** — Finding the right syllabus, PYQ, mid-sem paper, timetable, or academic calendar takes too long.
- **Slow issue reporting** — Hostel, lab, library, fee, or campus complaints have no simple online tracking.
- **Hard-to-update pages** — Updating gallery photos, notices, sports houses, or faculty info shouldn't require editing code every time.

This portal solves all four — giving **visitors** clear information, **students** instant access to academics and support, and **college staff** built-in dashboards to manage daily operations.

---

## How to Use It

| Who you are | Where to start | What you can do |
| --- | --- | --- |
| **Visitor / Applicant** | `/` · `/admission-help` · `/departments` | Read official notices, explore B.Tech branches, check admission/fee guides, view campus life & gallery, find emergency helplines |
| **Student** | `/student/login` → `/dashboard` | Access your dashboard & profile, check syllabi/PYQs/timetables/results, submit and track campus complaints |
| **Faculty & Staff** | `/staff/login` | Automatically routed to your role dashboard (HOD, Faculty, Dean, Registrar, Accounts, Hostel, Mess, Lab, Librarian, Security, or Webmaster CMS) |
| **Administrator** | `/admin/login` | Manage staff accounts, oversee complaints, and control platform-wide settings |

> **Works on every screen:** Built responsive for phones, tablets, laptops, and desktops, with both **Light & Dark mode** and a companion **Android app**.

---

## Built With

- **Frontend:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4
- **Animation:** GSAP, Framer Motion, Web Animations API (including the 8-step GECK emblem intro)
- **Backend & Data:** Next.js Route Handlers, PostgreSQL, Prisma ORM, Zod
- **Storage & Services:** Vercel Blob, Cloudinary, Google Drive API, Resend / Nodemailer
- **Hosting:** Vercel + Vercel Analytics

---

## Run Locally

```bash
# 1. Clone the repo
git clone https://github.com/XYZcode94/geckCollegeHelpDesk.git
cd geckCollegeHelpDesk

# 2. Install packages (also generates Prisma client automatically)
npm install

# 3. Create your local environment file
cp .env.example .env.local
# Fill in DATABASE_URL, DIRECT_URL, and other keys from .env.example

# 4. Start the dev server
npm run dev
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

> **Tip:** The opening GECK emblem animation plays once per browser session on `/`. Open an incognito window (or run `sessionStorage.removeItem('geck_emblem_intro_seen'); location.reload();` in DevTools) to watch it again.

---

<details>
<summary><strong>Folder Map</strong></summary>

```text
├── prisma/          Database schema & idempotent migration scripts
├── public/          Official logo, campus photos, static PDFs, favicons
├── src/
│   ├── app/         Pages & API routes (about, campus, dashboard, departments, gallery, notices, resources, staff, student, api)
│   ├── components/  Shared UI (Navbar, Footer, EmblemIntro, ThemeToggle, role modules)
│   ├── data/        Static configuration & fallback data
│   ├── lib/         Auth, Prisma client, SEO, helpers, navigation history
│   ├── store/       Zustand UI state
│   └── types/       Shared TypeScript types
├── tests/           Automated test suite (tsx --test)
└── .env.example     Safe template of required environment variables
```

</details>

<details>
<summary><strong>Scripts & Database Migrations</strong></summary>

### Common Commands
| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local development server |
| `npm run build` | Generate Prisma client & create production build |
| `npm run start` | Run production server locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run automated tests |
| `npx tsc --noEmit` | Check TypeScript types |

### One-Time Idempotent Data Migrations
All commands below are safe to rerun and require `DATABASE_URL` and `DIRECT_URL` to be set:

- `npm run migrate:academic-repository` — Creates academic-document schema and imports legacy metadata as unpublished/unverified until staff confirm files and academic years.
- `npm run migrate:timetable` — Creates timetable tables and imports the legacy registry as unpublished/unverified until Webmaster assigns a verified batch and PDF.
- `npm run migrate:academic-calendar` — Creates annual calendar tables and imports the 2026 holiday list and summary highlights without overwriting existing calendars.
- `npm run migrate:gallery` — Adds Google Drive-backed gallery fields and imports existing albums (clearing known broken cover links).
- `npm run migrate:sports-society` — Creates the CMS-managed sports society page and imports houses, championships, disciplines, and teams once without overwriting later edits.

</details>

---

## Security & Contributing

- Never commit `.env`, `.env.local`, `google-credentials.json`, `token.json`, or `.apk` builds (blocked in `.gitignore`).
- Before pushing changes, run `npx tsc --noEmit` and `npm test`.

---

<div align="center">

**Government Engineering College, Kishanganj**  
Mahesh Bathna, Kishanganj, Bihar — 855107  
*Affiliated to Bihar Engineering University (BEU), Patna · AICTE Approved*

</div>

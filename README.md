This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [https://geckcollegehelpdesk.vercel.app/](https://geckcollegehelpdesk.vercel.app/) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Academic repository migration

Run `npm run migrate:academic-repository` to apply the additive academic-document schema and import the legacy repository metadata. The command is safe to rerun: source keys prevent duplicates, and existing document metadata is not overwritten.

The importer preserves the legacy links and generic year in `legacyYear`. Imported records remain unpublished and unverified until staff confirm the document files and category-specific academic year. It does not create or upload the missing PDF files. Configure `DATABASE_URL` and `DIRECT_URL` in the local environment before running the migration; do not commit credentials.

## Timetable migration

Run `npm run migrate:timetable` to create timetable tables and import the existing hardcoded registry as unpublished, unverified legacy records. The migration is safe to rerun and does not invent an admission-batch assignment or import the HOD sample slots. The Webmaster must assign a verified batch and PDF before publishing a routine. Configure `DATABASE_URL` and `DIRECT_URL` before running the migration; do not commit credentials.

## Academic calendar migration

Run `npm run migrate:academic-calendar` to create the annual calendar tables and import the existing 2026 holiday list exactly as currently published, including the five existing summary-card highlights. The importer is idempotent and preserves any existing calendar. New or edited calendars remain unpublished until their content is verified; an official PDF is optional, and is only exposed publicly after PDF verification. Configure `DATABASE_URL` and `DIRECT_URL` before running the migration; do not commit credentials.

## Gallery migration
Run `npm run migrate:gallery` to add database-backed Drive folder, publication, archive, and ordering fields and import the existing two gallery albums without overwriting existing album details. Known broken cover links are cleared; cards use the first accessible event photo and show a non-broken placeholder when no photo is available. The Freshers Party folder ID currently configured in the project no longer exists in Drive, so Webmaster must replace it with the correct folder ID or upload a cover before publishing its gallery. Existing albums remain published by the migration. Configure `DATABASE_URL` and `DIRECT_URL` before running the migration; do not commit credentials.

## Sports society migration
Run `npm run migrate:sports-society` to create the database-managed sports society page and import the existing house profiles, championship history, sports disciplines, and varsity teams exactly once. The importer preserves all existing page content on reruns, so later Webmaster edits are not overwritten. Webmaster can manage the page at `/staff/webmaster/sports-society`; public house details open in a house-colored dialog and close from the close button, Escape, or the backdrop. Configure `DATABASE_URL` and `DIRECT_URL` before running the migration; do not commit credentials.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

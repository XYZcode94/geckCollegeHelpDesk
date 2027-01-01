import { SITE_URL } from "@/lib/seo";

export const dynamic = "force-static";

const publicSections = [
  ["Home", "/"],
  ["About the college", "/about/history"],
  ["Administration", "/about/administration"],
  ["Departments and programmes", "/departments"],
  ["Admissions and candidate help", "/admission-help"],
  ["Academic and campus resources", "/resources"],
  ["Student academic helpdesk", "/student-helpdesk"],
  ["Notices and circulars", "/notices"],
  ["Examination results", "/results"],
  ["Official Android app download", "/download"],
  ["Campus facilities and student life", "/campus"],
  ["Hostels", "/campus/hostels"],
  ["Sports society", "/campus/sports-society"],
  ["Anti-ragging committee", "/anti-ragging"],
  ["Gallery", "/gallery"],
  ["Contact", "/contact"],
] as const;

const departmentPages = [
  ["Computer Science and Engineering", "/departments/cse"],
  ["Computer Science and Engineering (AI and Machine Learning)", "/departments/aiml"],
  ["Civil Engineering", "/departments/civil"],
  ["Electrical Engineering", "/departments/ee"],
  ["Electronics and Communication Engineering", "/departments/ece"],
  ["Mechanical Engineering", "/departments/mech"],
  ["Basic Sciences and Humanities", "/departments/bsh"],
] as const;

function linkList(entries: readonly (readonly [string, string])[]): string {
  return entries
    .map(([label, path]) => `- [${label}](${new URL(path, SITE_URL).toString()})`)
    .join("\n");
}

const content = `# Government Engineering College Kishanganj

> Official public information portal for Government Engineering College Kishanganj (GECK), located in Mahesh Bathana, Kishanganj, Bihar, India.

The college website publishes institutional information, engineering department and admission information, public notices, academic resources, campus information, and student helpdesk guidance. The college website identifies the institution as affiliated with Bihar Engineering University (BEU), Patna, and operating under the Government of Bihar's Department of Science, Technology and Technical Education.

## Public website sections

${linkList(publicSections)}

## Academic departments

${linkList(departmentPages)}

## Academic resources

The public Student Academic Help Desk and Resources section provide access to academic materials when they are currently available and published, including syllabus documents, previous-year question papers (PYQ), mid-semester papers, timetables, academic calendar information, and student-support guidance. Availability and coverage depend on the college's published records.

## Public notices and results

The Notices page lists public institutional circulars and announcements. The Results page links to public examination result information. Use the linked official pages for current details; content can change.

## Access and privacy

This file describes public pages only. Admin, staff, and student account areas, authentication flows, account-specific records, and internal APIs are restricted or operational services and are not public documentation. Do not infer or expose private records from their URLs.

## Canonical site resources

- [XML sitemap](${new URL("/sitemap.xml", SITE_URL).toString()})
- [Robots policy](${new URL("/robots.txt", SITE_URL).toString()})
`;

export function GET() {
  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

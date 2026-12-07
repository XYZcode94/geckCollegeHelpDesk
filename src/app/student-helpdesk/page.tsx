import type { Metadata } from "next";
import { StudentHelpdesk } from "@/components/helpdesk";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  path: "/student-helpdesk",
  title: "Student Academic & Help Desk",
  description:
    "Central repository for engineering syllabus, BEU past questions (PYQ), class timetables, holidays, and student welfare schemes.",
});

export default function HelpdeskPage() {
  return (
    <main className="min-h-screen bg-background text-foreground transition-colors">
      <StudentHelpdesk />
    </main>
  );
}
import type { Metadata } from "next";
import { StudentHelpdesk } from "@/components/helpdesk";

export const metadata: Metadata = {
  title: "Student Academic & Help Desk | GEC Kishanganj",
  description:
    "Central repository for engineering syllabus, BEU past questions (PYQ), class timetables, holidays, and student welfare schemes.",
};

export default function HelpdeskPage() {
  return (
    <main className="min-h-screen bg-background text-foreground transition-colors">
      <StudentHelpdesk />
    </main>
  );
}
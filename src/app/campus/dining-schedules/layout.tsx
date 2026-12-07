import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  path: "/campus/dining-schedules",
  title: "Campus Dining Schedules",
  description:
    "Published dining schedule and meal information for the Government Engineering College Kishanganj campus.",
});

export default function DiningSchedulesLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}

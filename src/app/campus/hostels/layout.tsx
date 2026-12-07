import type { Metadata } from "next";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  path: "/campus/hostels",
  title: "Hostel Facilities",
  description:
    "Public information about student accommodation and hostel facilities at Government Engineering College Kishanganj.",
});

export default function HostelsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}

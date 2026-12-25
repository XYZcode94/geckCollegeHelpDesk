import React from "react";
import { unstable_cache } from "next/cache";
import prisma, { isDatabaseConfigured } from "@/lib/prisma";
import {
  NoticesClientView,
  NoticeItem,
} from "@/components/notices/NoticesClientView";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const revalidate = 60;

export const metadata: Metadata = createPageMetadata({
  path: "/notices",
  title: "Notices & Circulars",
  description:
    "Official regulatory orders, academic calendars, exam datesheets, and administrative circulars of Government Engineering College Kishanganj.",
});

const getCachedNoticesIndex = unstable_cache(
  async (): Promise<NoticeItem[]> => {
    const dbNotices = await prisma.notice.findMany({
      select: {
        id: true,
        title: true,
        description: true,
        date: true,
        category: true,
        isImportant: true,
        fileUrl: true,
        fileType: true,
      },
      orderBy: [
        { isImportant: "desc" },
        { date: "desc" },
        { id: "desc" },
      ],
      take: 100,
    });

    return dbNotices.map((n) => ({
      id: String(n.id),
      title: n.title,
      description: n.description || "",
      date: n.date ? new Date(n.date).toISOString() : new Date().toISOString(),
      category: n.category ? n.category.trim() : "General",
      isImportant: Boolean(n.isImportant),
      fileUrl: n.fileUrl || null,
      fileType: n.fileType || null,
    }));
  },
  ["notices-index-page"],
  { revalidate: 60, tags: ["notices"] }
);

export default async function NoticesPage() {
  let notices: NoticeItem[] = [];

  if (isDatabaseConfigured()) {
    try {
      notices = await getCachedNoticesIndex();
    } catch (error) {
      console.error("Server-side notices query failed:", error);
    }
  }

  return <NoticesClientView initialNotices={notices} />;
}

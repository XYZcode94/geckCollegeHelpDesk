import React from "react";
import prisma from "@/lib/prisma";
import {
  NoticesClientView,
  NoticeItem,
} from "@/components/notices/NoticesClientView";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  path: "/notices",
  title: "Notices & Circulars",
  description:
    "Official regulatory orders, academic calendars, exam datesheets, and administrative circulars of Government Engineering College Kishanganj.",
});

export default async function NoticesPage() {
  let notices: NoticeItem[] = [];

  try {
    const dbNotices = await prisma.notice.findMany({
      orderBy: [
        { isImportant: "desc" },
        { date: "desc" },
        { id: "desc" },
      ],
      take: 100,
    });

    if (dbNotices && dbNotices.length > 0) {
      notices = dbNotices.map((n) => ({
        id: String(n.id),
        title: n.title,
        description: n.description || "",
        date: n.date ? new Date(n.date).toISOString() : new Date().toISOString(),
        category: n.category ? n.category.trim() : "General",
        isImportant: Boolean(n.isImportant),
        fileUrl: n.fileUrl || null,
        fileType: n.fileType || null,
      }));
    }
  } catch (error) {
    console.error("Server-side notices query failed:", error);
  }

  return <NoticesClientView initialNotices={notices} />;
}
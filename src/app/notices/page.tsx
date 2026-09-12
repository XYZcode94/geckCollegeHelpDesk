import React from "react";
import prisma from "@/lib/prisma";
import {
  NoticesClientView,
  NoticeItem,
} from "@/components/notices/NoticesClientView";

export const dynamic = "force-dynamic";

export default async function NoticesPage() {
  let notices: NoticeItem[] = [];

  try {
    const dbNotices = await prisma.notice.findMany({
      orderBy: [
        { isImportant: "desc" },
        { date: "desc" },
        { id: "desc" },
      ],
      take: 50,
    });

    if (dbNotices && dbNotices.length > 0) {
      notices = dbNotices.map((n) => {
        const timestamp = n.date
          ? new Date(n.date).toISOString()
          : new Date().toISOString();

        return {
          id: n.id,
          title: n.title,
          description: n.description || "",
          date: timestamp,
          category: n.category || "GENERAL",
          isImportant: Boolean(n.isImportant),
          fileUrl: n.fileUrl || null,
          fileType: n.fileType || null,
        };
      });
    }
  } catch (error) {
    console.error("Server-side notices query failed:", error);
  }

  return <NoticesClientView initialNotices={notices} />;
}
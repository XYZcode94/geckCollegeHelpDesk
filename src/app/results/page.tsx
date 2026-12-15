import React from "react";
import prisma from "@/lib/prisma";
import {
  ResultsHubClientView,
  BEUExamItem,
} from "@/components/results/ResultsHubClientView";
import { createPageMetadata } from "@/lib/seo";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  path: "/results",
  title: "BEU Examination Results & Grade Cards",
  description:
    "Official semester scorecards, provisional results, and back-paper grade archives affiliated with Bihar Engineering University (BEU), Patna.",
});

export default async function ResultsHubPage() {
  let exams: BEUExamItem[] = [];

  try {
    const dbExams = await prisma.bEUExam.findMany({
      orderBy: [{ isLatest: "desc" }, { createdAt: "desc" }],
    });

    exams = dbExams.map((item) => ({
      id: String(item.id),
      title: item.title,
      semesterNumber: item.semesterNumber,
      sessionYear: item.sessionYear,
      batch: item.batch,
      examHeld: item.examHeld,
      publishedDate: item.publishedDate,
      examId: item.examId,
      isLatest: Boolean(item.isLatest),
    }));
  } catch (error) {
    console.error("Database BEU exams query failed:", error);
  }

  return <ResultsHubClientView initialExams={exams} />;
}

import React from "react";
import prisma from "@/lib/prisma";
import { beuExamDirectory } from "@/data/beuResults";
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

    if (dbExams && dbExams.length > 0) {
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
    }
  } catch (error) {
    console.error("Database BEU exams query failed, falling back to static:", error);
  }

  // Fallback to static mock records if database has not been seeded or returned empty
  if (exams.length === 0) {
    exams = beuExamDirectory;
  }

  return <ResultsHubClientView initialExams={exams} />;
}
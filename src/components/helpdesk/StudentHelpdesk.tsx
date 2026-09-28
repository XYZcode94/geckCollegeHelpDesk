"use client";

import { useState } from "react";
import BackToHome from "@/components/navigation/BackToHome";
import { HelpdeskHero } from "./HelpdeskHero";
import { ResourceMatrix } from "./ResourceMatrix";
import { TimetableCalendar } from "./TimetableCalendar";
import { EssentialPortals } from "./EssentialPortals";

export const StudentHelpdesk = () => {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8 pb-20">
      <BackToHome currentPage="Student Academic & Welfare Desk" />
      <HelpdeskHero searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      <ResourceMatrix searchQuery={searchQuery} />
      <TimetableCalendar />
      <EssentialPortals />
    </div>
  );
};

export default StudentHelpdesk;
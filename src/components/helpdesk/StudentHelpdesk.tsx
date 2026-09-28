"use client";

import { useState } from "react";
import { HelpdeskHero } from "./HelpdeskHero";
import { ResourceMatrix } from "./ResourceMatrix";
import { TimetableCalendar } from "./TimetableCalendar";
import { EssentialPortals } from "./EssentialPortals";

export const StudentHelpdesk = () => {
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8">
      <HelpdeskHero searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
      <ResourceMatrix searchQuery={searchQuery} />
      <TimetableCalendar />
      <EssentialPortals />
    </div>
  );
};

export default StudentHelpdesk;
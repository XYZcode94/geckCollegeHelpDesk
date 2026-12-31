"use client";

import React from "react";
import BackToHome from "@/components/navigation/BackToHome";
import ActiveDevicesCard from "@/components/ActiveDevicesCard";

export default function StudentDevicesPage() {
  return (
    <div className="min-h-screen bg-background text-foreground py-6 sm:py-8 px-4 sm:px-6 lg:px-8 pb-20">
      <div className="mx-auto max-w-4xl space-y-5">
        <BackToHome
          fallbackHref="/student/profile"
          currentPage="Active Devices"
          className="!mb-0"
        />
        <ActiveDevicesCard redirectOnLogout="/student/login" />
      </div>
    </div>
  );
}

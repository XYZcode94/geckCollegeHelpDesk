import React from "react";
import { redirect } from "next/navigation";
import { getStaffSession } from "@/lib/auth";
import { StaffShell } from "@/components/staff/StaffShell";

export const metadata = {
  title: "Staff Portal | Government Engineering College",
  description: "Centralized Staff Management and Grievance Portal",
};

export default async function StaffRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const staff = await getStaffSession();

  // If no session is resolved on protected subroutes, defer to middleware /staff/login
  if (!staff) {
    return <>{children}</>;
  }

  return <StaffShell staff={staff}>{children}</StaffShell>;
}
import React from "react";
import AntiRaggingManager from "@/components/anti-ragging/AntiRaggingManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Internal Committee & Anti-Ragging CMS | Webmaster",
  description: "Manage public committee members, statutory contacts, and SHe-Box configurations.",
};

export default function WebmasterAntiRaggingPage() {
  return <AntiRaggingManager />;
}
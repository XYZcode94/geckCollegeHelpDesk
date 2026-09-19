import React from "react";
import ContactInquiriesManager from "@/components/contact/ContactInquiriesManager";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Inquiries & Contact CMS | Webmaster",
  description: "Manage incoming public inquiries and configure contact page settings.",
};

export default function WebmasterInquiriesPage() {
  return <ContactInquiriesManager />;
}
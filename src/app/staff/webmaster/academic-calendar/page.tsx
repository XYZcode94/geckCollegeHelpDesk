import { redirect } from "next/navigation";
import { getAuthorizedStaff } from "@/lib/authorization";
import AcademicCalendarManager from "@/components/webmaster/AcademicCalendarManager";

export const dynamic = "force-dynamic";

export default async function WebmasterAcademicCalendarPage() {
  const auth = await getAuthorizedStaff();
  if (!auth) redirect("/staff/login?redirect=/staff/webmaster/academic-calendar");
  if (!auth.permissions.includes("academic-calendar.manage")) redirect("/staff/forbidden");

  return <AcademicCalendarManager />;
}

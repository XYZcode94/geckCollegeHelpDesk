import { redirect } from "next/navigation";
import { getAuthorizedStaff } from "@/lib/authorization";
import TimetableManager from "@/components/webmaster/TimetableManager";

export const dynamic = "force-dynamic";

export default async function WebmasterTimetablesPage() {
  const auth = await getAuthorizedStaff();
  if (!auth) redirect("/staff/login?redirect=/staff/webmaster/timetables");
  if (!auth.permissions.includes("timetable.manage")) redirect("/staff/forbidden");

  return <TimetableManager />;
}

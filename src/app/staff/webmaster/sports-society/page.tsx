import { redirect } from "next/navigation";
import { getAuthorizedStaff } from "@/lib/authorization";
import SportsSocietyManager from "@/components/webmaster/SportsSocietyManager";

export const dynamic = "force-dynamic";

export default async function WebmasterSportsSocietyPage() {
  const auth = await getAuthorizedStaff();
  if (!auth) redirect("/staff/login?redirect=/staff/webmaster/sports-society");
  if (!auth.permissions.includes("sports-society.manage")) redirect("/staff/forbidden");

  return <SportsSocietyManager />;
}

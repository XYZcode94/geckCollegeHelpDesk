import { redirect } from "next/navigation";
import { getAuthorizedStaff } from "@/lib/authorization";
import GalleryManager from "@/components/webmaster/GalleryManager";

export const dynamic = "force-dynamic";

export default async function WebmasterGalleryPage() {
  const auth = await getAuthorizedStaff();
  if (!auth) redirect("/staff/login?redirect=/staff/webmaster/gallery");
  if (!auth.permissions.includes("gallery.manage")) redirect("/staff/forbidden");

  return <GalleryManager />;
}

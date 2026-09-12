import { NextResponse } from "next/server";
import { getAuthorizedStaff } from "@/lib/authorization";

export async function GET() {
  try {
    const auth = await getAuthorizedStaff();
    if (!auth) {
      return NextResponse.json({ success: false, redirectUrl: "/staff/login" }, { status: 401 });
    }

    const role = auth.session.role?.toUpperCase();
    let redirectUrl = "/staff/dashboard";

    switch (role) {
      case "DEAN":
        redirectUrl = "/staff/dean/dashboard";
        break;
      case "HOD":
        redirectUrl = "/staff/hod/dashboard";
        break;
      case "FACILITY_MANAGER":
      case "ESTATE_INCHARGE":
        redirectUrl = "/staff/estate/dashboard";
        break;
      case "REGISTRAR":
      case "CLERK":
        redirectUrl = "/staff/registrar/dashboard";
        break;
      case "LIBRARIAN":
        redirectUrl = "/staff/librarian/dashboard";
        break;
      case "LAB_ASSISTANT":
        redirectUrl = "/staff/lab/dashboard";
        break;
      case "WARDEN":
      case "HOSTEL_INCHARGE":
      case "MESS_INCHARGE":
        redirectUrl = "/staff/hostel/dashboard";
        break;
      default:
        redirectUrl = "/staff/dashboard";
        break;
    }

    return NextResponse.json({ success: true, redirectUrl, role });
  } catch (error) {
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
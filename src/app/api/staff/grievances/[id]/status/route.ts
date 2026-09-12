import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { verifyStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("staff_session")?.value;
    const session = await verifyStaffSession(token);

    if (!session) {
      return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    const { status, adminRemarks } = await req.json();

    const updated = await prisma.grievanceTicket.update({
      where: { id },
      data: {
        status,
        ...(adminRemarks ? { adminRemarks } : {}),
      },
    });

    revalidatePath("/staff/estate/workorders");
    revalidatePath("/staff/registrar/complaints");

    return NextResponse.json({ success: true, ticket: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
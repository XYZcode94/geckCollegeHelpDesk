import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getStaffSession } from "@/lib/auth";
import prisma from "@/lib/prisma";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getStaffSession(req);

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
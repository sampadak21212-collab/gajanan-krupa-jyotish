import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateStoreAsync } from "@/lib/store";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  const body = await req.json();

  const enrolment = await updateStoreAsync((store) => {
    const idx = store.enrolments.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    store.enrolments[idx] = { ...store.enrolments[idx], ...body, id };
    if (body.paymentStatus) {
      const pay = store.payments.find(
        (p) => p.entityType === "course" && p.entityId === id
      );
      if (pay) {
        pay.status = body.paymentStatus;
        pay.updatedAt = new Date().toISOString();
      }
    }
    return store.enrolments[idx];
  });

  if (!enrolment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ enrolment });
}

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

  const result = await updateStoreAsync((store) => {
    const idx = store.appointments.findIndex((a) => a.id === id);
    if (idx === -1) return { error: "Not found", status: 404 as const };

    const target = store.appointments[idx];
    // Prevent reschedule double-booking
    if (
      (body.date && body.date !== target.date) ||
      (body.slot && body.slot !== target.slot)
    ) {
      const nextDate = body.date || target.date;
      const nextSlot = body.slot || target.slot;
      const clash = store.appointments.find(
        (a) =>
          a.id !== id &&
          a.date === nextDate &&
          a.slot === nextSlot &&
          a.bookingStatus !== "Cancelled" &&
          a.bookingStatus !== "Rejected"
      );
      if (clash) {
        return { error: "Target slot is already booked.", status: 409 as const };
      }
    }

    store.appointments[idx] = { ...target, ...body, id };
    if (body.paymentStatus) {
      const pay = store.payments.find(
        (p) => p.entityType === "appointment" && p.entityId === id
      );
      if (pay) {
        pay.status = body.paymentStatus;
        pay.updatedAt = new Date().toISOString();
      }
    }
    return { appointment: store.appointments[idx], status: 200 as const };
  });

  if ("error" in result) {
    return NextResponse.json(result, { status: result.status });
  }
  return NextResponse.json({ appointment: result.appointment });
}

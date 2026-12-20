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

  const payment = await updateStoreAsync((store) => {
    const p = store.payments.find((x) => x.id === id);
    if (!p) return null;
    p.status = body.status || p.status;
    if (typeof body.verifiedServerSide === "boolean") {
      p.verifiedServerSide = body.verifiedServerSide;
    } else if (body.status === "Paid") {
      p.verifiedServerSide = true;
    }
    p.updatedAt = new Date().toISOString();

    if (p.entityType === "appointment") {
      const apt = store.appointments.find((a) => a.id === p.entityId);
      if (apt) {
        apt.paymentStatus = p.status;
        if (p.status === "Paid" && apt.bookingStatus === "Pending") {
          apt.bookingStatus = "Confirmed";
        }
      }
    } else if (p.entityType === "course") {
      const enr = store.enrolments.find((e) => e.id === p.entityId);
      if (enr) {
        enr.paymentStatus = p.status;
        if (p.status === "Paid" && enr.enrolmentStatus === "Pending") {
          enr.enrolmentStatus = "Confirmed";
        }
      }
    } else if (p.entityType === "gemstone") {
      const ord = store.orders.find((o) => o.id === p.entityId);
      if (ord) {
        ord.paymentStatus = p.status;
        if (p.status === "Paid" && ord.orderStatus === "Order Requested") {
          ord.orderStatus = "Confirmed";
        }
      }
    }
    return p;
  });

  if (!payment) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ payment });
}

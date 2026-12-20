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

  const order = await updateStoreAsync((store) => {
    const idx = store.orders.findIndex((o) => o.id === id);
    if (idx === -1) return null;
    store.orders[idx] = { ...store.orders[idx], ...body, id };
    if (body.paymentStatus) {
      const pay = store.payments.find(
        (p) => p.entityType === "gemstone" && p.entityId === id
      );
      if (pay) {
        pay.status = body.paymentStatus;
        pay.updatedAt = new Date().toISOString();
      }
    }
    return store.orders[idx];
  });

  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ order });
}

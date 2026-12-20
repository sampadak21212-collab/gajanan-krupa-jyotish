import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { updateStoreAsync } from "@/lib/store";

const patchSchema = z.object({
  status: z.enum(["New", "Contacted", "Confirmed", "Completed", "Cancelled"]),
});

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const body = await req.json();
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const booking = await updateStoreAsync((store) => {
    const item = (store.poojaBookings || []).find((b) => b.id === id);
    if (!item) return null;
    item.status = parsed.data.status;
    item.updatedAt = new Date().toISOString();
    return item;
  });

  if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ booking });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  await updateStoreAsync((store) => {
    store.poojaBookings = (store.poojaBookings || []).filter((b) => b.id !== id);
  });
  return NextResponse.json({ ok: true });
}

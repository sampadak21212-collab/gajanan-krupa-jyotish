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
  const gemstone = await updateStoreAsync((store) => {
    const idx = store.gemstones.findIndex((g) => g.id === id);
    if (idx === -1) return null;
    store.gemstones[idx] = { ...store.gemstones[idx], ...body, id };
    return store.gemstones[idx];
  });
  if (!gemstone) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ gemstone });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  await updateStoreAsync((store) => {
    store.gemstones = store.gemstones.filter((g) => g.id !== id);
  });
  return NextResponse.json({ ok: true });
}

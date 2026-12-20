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

  const item = await updateStoreAsync((store) => {
    const idx = store.gallery.findIndex((g) => g.id === id);
    if (idx === -1) return null;
    store.gallery[idx] = { ...store.gallery[idx], ...body, id };
    return store.gallery[idx];
  });

  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ item });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  await updateStoreAsync((store) => {
    store.gallery = store.gallery.filter((g) => g.id !== id);
  });
  return NextResponse.json({ ok: true });
}

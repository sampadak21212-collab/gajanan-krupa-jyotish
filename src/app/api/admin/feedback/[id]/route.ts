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

  const feedback = await updateStoreAsync((store) => {
    const idx = store.feedback.findIndex((f) => f.id === id);
    if (idx === -1) return null;
    store.feedback[idx] = { ...store.feedback[idx], ...body, id };
    return store.feedback[idx];
  });

  if (!feedback) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ feedback });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  await updateStoreAsync((store) => {
    store.feedback = store.feedback.filter((f) => f.id !== id);
  });
  return NextResponse.json({ ok: true });
}

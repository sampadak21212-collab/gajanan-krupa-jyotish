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
  const course = await updateStoreAsync((store) => {
    const idx = store.courses.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    store.courses[idx] = { ...store.courses[idx], ...body, id };
    return store.courses[idx];
  });
  if (!course) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ course });
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await context.params;
  await updateStoreAsync((store) => {
    store.courses = store.courses.filter((c) => c.id !== id);
  });
  return NextResponse.json({ ok: true });
}

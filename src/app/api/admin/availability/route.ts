import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateStoreAsync } from "@/lib/store";

export async function PUT(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const result = await updateStoreAsync((store) => {
      if (body.availability) {
        store.availability = { ...store.availability, ...body.availability };
      }
      if (Array.isArray(body.services)) {
        store.services = body.services;
      }
      return { availability: store.availability, services: store.services };
    });
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Failed to update availability" }, { status: 400 });
  }
}

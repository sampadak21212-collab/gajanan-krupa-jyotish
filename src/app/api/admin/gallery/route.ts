import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateStoreAsync } from "@/lib/store";
import type { GalleryItem } from "@/lib/types";

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  if (!body.url) {
    return NextResponse.json({ error: "Media URL is required" }, { status: 400 });
  }

  const item = await updateStoreAsync((store) => {
    const g: GalleryItem = {
      id: `gal-${Date.now()}`,
      type: body.type === "video" ? "video" : "image",
      url: body.url,
      category: body.category || "General",
      caption: body.caption || { en: "", hi: "", mr: "" },
      order: Number(body.order) || store.gallery.length + 1,
      active: body.active !== false,
      createdAt: new Date().toISOString(),
    };
    store.gallery.push(g);
    return g;
  });

  return NextResponse.json({ item }, { status: 201 });
}

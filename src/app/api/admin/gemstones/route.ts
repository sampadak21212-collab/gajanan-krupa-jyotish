import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateStoreAsync } from "@/lib/store";
import type { GemstoneProduct } from "@/lib/types";

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json();
  const id = `gem-${Date.now()}`;
  const gemstone: GemstoneProduct = {
    id,
    name: body.name,
    planet: body.planet || { en: "", hi: "", mr: "" },
    description: body.description,
    images: Array.isArray(body.images) && body.images.length > 0 ? body.images : ["/images/gem-ruby.jpg"],
    origin: body.origin || { en: "", hi: "", mr: "" },
    quality: body.quality || { en: "", hi: "", mr: "" },
    certification: body.certification || { en: "", hi: "", mr: "" },
    orderInstructions: body.orderInstructions || { en: "", hi: "", mr: "" },
    variants: Array.isArray(body.variants) ? body.variants : [],
    stockStatus: body.stockStatus || "in_stock",
    published: body.published !== false,
    createdAt: new Date().toISOString(),
  };
  await updateStoreAsync((store) => {
    store.gemstones.unshift(gemstone);
  });
  return NextResponse.json({ gemstone }, { status: 201 });
}

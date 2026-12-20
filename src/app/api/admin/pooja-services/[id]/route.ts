import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { updateStoreAsync } from "@/lib/store";
import { poojaServiceSchema, slugifyPoojaName } from "@/lib/pooja";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  try {
    const body = await req.json();
    const result = await updateStoreAsync((store) => {
      const list = store.poojaServices || [];
      const idx = list.findIndex((s) => s.id === id);
      if (idx === -1) return { error: "Service not found", status: 404 as const };

      const existing = list[idx];
      const mergedRaw = {
        name: body.name ?? existing.name,
        description: body.description ?? existing.description,
        priceType: body.priceType ?? existing.priceType,
        price:
          body.price !== undefined
            ? body.price === "" || body.price === null
              ? undefined
              : Number(body.price)
            : existing.price,
        minPrice:
          body.minPrice !== undefined
            ? body.minPrice === "" || body.minPrice === null
              ? null
              : Number(body.minPrice)
            : existing.minPrice ?? null,
        maxPrice:
          body.maxPrice !== undefined
            ? body.maxPrice === "" || body.maxPrice === null
              ? null
              : Number(body.maxPrice)
            : existing.maxPrice ?? null,
        category: body.category ?? existing.category,
        image: body.image ?? existing.image,
        gallery: Array.isArray(body.gallery) ? body.gallery : existing.gallery || [],
        isActive: typeof body.isActive === "boolean" ? body.isActive : existing.isActive,
        displayOrder:
          body.displayOrder !== undefined ? Number(body.displayOrder) || 0 : existing.displayOrder,
      };

      const parsed = poojaServiceSchema.safeParse(mergedRaw);
      if (!parsed.success) {
        return {
          error: parsed.error.issues[0]?.message || "Invalid pooja service data",
          status: 400 as const,
        };
      }

      const v = parsed.data;
      const basePrice = v.priceType === "range" ? Number(v.minPrice) : Number(v.price);

      const updated = {
        ...existing,
        ...v,
        id,
        slug:
          v.name !== existing.name
            ? slugifyPoojaName(v.name) || existing.slug
            : existing.slug,
        price: basePrice,
        minPrice: v.priceType === "range" ? Number(v.minPrice) : null,
        maxPrice: v.priceType === "range" ? Number(v.maxPrice) : null,
        updatedAt: new Date().toISOString(),
      };
      list[idx] = updated;
      store.poojaServices = list;
      return { service: updated, status: 200 as const };
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ service: result.service });
  } catch {
    return NextResponse.json({ error: "Failed to update service" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const deleted = await updateStoreAsync((store) => {
    const before = (store.poojaServices || []).length;
    store.poojaServices = (store.poojaServices || []).filter((s) => s.id !== id);
    return store.poojaServices.length < before;
  });

  if (!deleted) {
    return NextResponse.json({ error: "Service not found" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}

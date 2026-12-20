import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readStoreAsync, updateStoreAsync } from "@/lib/store";
import {
  poojaServiceSchema,
  slugifyPoojaName,
  sortPoojaServices,
} from "@/lib/pooja";
import type { PoojaService } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const store = await readStoreAsync();
  const services = sortPoojaServices(store.poojaServices || [], "price_asc");
  const bookings = store.poojaBookings || [];
  const stats = {
    total: services.length,
    active: services.filter((s) => s.isActive).length,
    inactive: services.filter((s) => !s.isActive).length,
    bookings: bookings.length,
    newBookings: bookings.filter((b) => b.status === "New").length,
  };

  return NextResponse.json({ services, bookings, stats });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = poojaServiceSchema.safeParse({
      ...body,
      price: body.price === "" || body.price === null || body.price === undefined ? undefined : Number(body.price),
      minPrice:
        body.minPrice === "" || body.minPrice === null || body.minPrice === undefined
          ? null
          : Number(body.minPrice),
      maxPrice:
        body.maxPrice === "" || body.maxPrice === null || body.maxPrice === undefined
          ? null
          : Number(body.maxPrice),
      displayOrder: Number(body.displayOrder) || 0,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid pooja service data" },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const now = new Date().toISOString();
    const id = `pooja-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const basePrice = input.priceType === "range" ? Number(input.minPrice) : Number(input.price);

    const service: PoojaService = {
      id,
      name: input.name,
      slug: `${slugifyPoojaName(input.name) || "pooja"}-${Date.now().toString(36).slice(-3)}`,
      description: input.description,
      price: basePrice,
      minPrice: input.priceType === "range" ? Number(input.minPrice) : null,
      maxPrice: input.priceType === "range" ? Number(input.maxPrice) : null,
      priceType: input.priceType,
      category: input.category,
      image: input.image,
      gallery: input.gallery,
      isActive: input.isActive,
      displayOrder: input.displayOrder,
      createdAt: now,
      updatedAt: now,
    };

    await updateStoreAsync((store) => {
      store.poojaServices = store.poojaServices || [];
      store.poojaServices.push(service);
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create service" }, { status: 500 });
  }
}

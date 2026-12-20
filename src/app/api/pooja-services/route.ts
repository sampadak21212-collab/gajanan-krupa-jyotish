import { NextRequest, NextResponse } from "next/server";
import { readStoreAsync } from "@/lib/store";
import { sortPoojaServices, type PoojaSortOption } from "@/lib/pooja";

export const dynamic = "force-dynamic";

const ALLOWED_SORTS = new Set<PoojaSortOption>([
  "price_asc",
  "price_desc",
  "name_asc",
  "name_desc",
]);

export async function GET(req: NextRequest) {
  const sortParam = (req.nextUrl.searchParams.get("sort") || "price_asc") as PoojaSortOption;
  const sortBy = ALLOWED_SORTS.has(sortParam) ? sortParam : "price_asc";

  const store = await readStoreAsync();
  // Strictly return ONLY active services for public users
  const activeServices = (store.poojaServices || []).filter((s) => s.isActive);
  const sorted = sortPoojaServices(activeServices, sortBy);

  return NextResponse.json({ services: sorted, sort: sortBy });
}

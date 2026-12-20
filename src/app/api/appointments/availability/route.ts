import { NextRequest, NextResponse } from "next/server";
import { getSlotsForDate, readStoreAsync } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const date = req.nextUrl.searchParams.get("date");
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "Invalid date parameter" }, { status: 400 });
  }
  const store = await readStoreAsync();
  const result = getSlotsForDate(store, date);
  return NextResponse.json(result);
}

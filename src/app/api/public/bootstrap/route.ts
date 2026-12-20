import { NextResponse } from "next/server";
import { readStoreAsync, sanitizePublicStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = await readStoreAsync();
  return NextResponse.json(sanitizePublicStore(store));
}

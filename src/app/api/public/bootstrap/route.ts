import { NextResponse } from "next/server";
import { readStore, sanitizePublicStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const store = readStore();
  return NextResponse.json(sanitizePublicStore(store));
}

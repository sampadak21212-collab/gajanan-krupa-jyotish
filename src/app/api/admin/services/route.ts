import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { readStoreAsync, updateStoreAsync } from "@/lib/store";
import type { ServiceType } from "@/lib/types";

export const dynamic = "force-dynamic";

const localizedSchema = z.object({
  en: z.string().trim().min(1),
  hi: z.string().trim().optional().default(""),
  mr: z.string().trim().optional().default(""),
});

const createServiceSchema = z.object({
  name: localizedSchema,
  description: localizedSchema,
  durationMinutes: z.number().int().min(5).max(360).default(30),
  onlineFee: z.number().finite().min(0),
  offlineFee: z.number().finite().min(0),
  existingCustomerFree: z.boolean().optional().default(false),
  active: z.boolean().optional().default(true),
  icon: z.string().trim().min(1).default("sparkles"),
});

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const store = await readStoreAsync();
  const services = store.services || [];
  const stats = {
    total: services.length,
    active: services.filter((s) => s.active).length,
    hidden: services.filter((s) => !s.active).length,
  };
  return NextResponse.json({ services, stats });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const parsed = createServiceSchema.safeParse({
      ...body,
      durationMinutes: Number(body.durationMinutes) || 30,
      onlineFee: Number(body.onlineFee),
      offlineFee: Number(body.offlineFee),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid consultation service data" },
        { status: 400 }
      );
    }

    const v = parsed.data;
    const service: ServiceType = {
      id: `srv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: {
        en: v.name.en,
        hi: v.name.hi || v.name.en,
        mr: v.name.mr || v.name.en,
      },
      description: {
        en: v.description.en,
        hi: v.description.hi || v.description.en,
        mr: v.description.mr || v.description.en,
      },
      durationMinutes: v.durationMinutes,
      onlineFee: v.onlineFee,
      offlineFee: v.offlineFee,
      existingCustomerFree: v.existingCustomerFree,
      active: v.active,
      icon: v.icon,
    };

    await updateStoreAsync((store) => {
      store.services = store.services || [];
      store.services.push(service);
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create consultation service" }, { status: 500 });
  }
}

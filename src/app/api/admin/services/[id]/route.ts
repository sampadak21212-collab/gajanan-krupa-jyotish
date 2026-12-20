import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { updateStoreAsync } from "@/lib/store";

const patchSchema = z.object({
  name: z
    .object({
      en: z.string().trim().min(1),
      hi: z.string().trim().optional().default(""),
      mr: z.string().trim().optional().default(""),
    })
    .optional(),
  description: z
    .object({
      en: z.string().trim().min(1),
      hi: z.string().trim().optional().default(""),
      mr: z.string().trim().optional().default(""),
    })
    .optional(),
  durationMinutes: z.number().int().min(5).max(360).optional(),
  onlineFee: z.number().finite().min(0).optional(),
  offlineFee: z.number().finite().min(0).optional(),
  existingCustomerFree: z.boolean().optional(),
  active: z.boolean().optional(),
  icon: z.string().trim().min(1).optional(),
});

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  try {
    const body = await req.json();
    const parsed = patchSchema.safeParse({
      ...body,
      durationMinutes:
        body.durationMinutes !== undefined ? Number(body.durationMinutes) : undefined,
      onlineFee: body.onlineFee !== undefined ? Number(body.onlineFee) : undefined,
      offlineFee: body.offlineFee !== undefined ? Number(body.offlineFee) : undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid service update" },
        { status: 400 }
      );
    }

    const v = parsed.data;
    const updated = await updateStoreAsync((store) => {
      const idx = (store.services || []).findIndex((s) => s.id === id);
      if (idx === -1) return null;
      const cur = store.services[idx];
      store.services[idx] = {
        ...cur,
        ...(v.name
          ? {
              name: {
                en: v.name.en,
                hi: v.name.hi || v.name.en,
                mr: v.name.mr || v.name.en,
              },
            }
          : {}),
        ...(v.description
          ? {
              description: {
                en: v.description.en,
                hi: v.description.hi || v.description.en,
                mr: v.description.mr || v.description.en,
              },
            }
          : {}),
        ...(v.durationMinutes !== undefined ? { durationMinutes: v.durationMinutes } : {}),
        ...(v.onlineFee !== undefined ? { onlineFee: v.onlineFee } : {}),
        ...(v.offlineFee !== undefined ? { offlineFee: v.offlineFee } : {}),
        ...(v.existingCustomerFree !== undefined
          ? { existingCustomerFree: v.existingCustomerFree }
          : {}),
        ...(v.active !== undefined ? { active: v.active } : {}),
        ...(v.icon !== undefined ? { icon: v.icon } : {}),
      };
      return store.services[idx];
    });

    if (!updated) return NextResponse.json({ error: "Service not found" }, { status: 404 });
    return NextResponse.json({ service: updated });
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
    const before = (store.services || []).length;
    store.services = (store.services || []).filter((s) => s.id !== id);
    return store.services.length < before;
  });

  if (!deleted) return NextResponse.json({ error: "Service not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

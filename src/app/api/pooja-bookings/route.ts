import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { updateStoreAsync } from "@/lib/store";
import { formatPoojaPrice } from "@/lib/pooja";
import { generateRef, sanitizeWhatsApp } from "@/lib/utils";
import type { PoojaBooking } from "@/lib/types";

const bookingSchema = z.object({
  poojaId: z.string().min(1),
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(20),
  email: z.string().trim().email().optional().or(z.literal("")),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  location: z.string().trim().min(2).max(200),
  requirements: z.string().trim().max(1000).optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = bookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please check all required booking fields.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const outcome = await updateStoreAsync((store) => {
      const pooja = (store.poojaServices || []).find(
        (p) => p.id === input.poojaId && p.isActive
      );
      if (!pooja) {
        return { error: "Selected Pooja service is unavailable.", status: 404 as const };
      }

      const now = new Date().toISOString();
      const reference = generateRef("PJA");
      const priceLabel = formatPoojaPrice(pooja);

      const booking: PoojaBooking = {
        id: `pb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        reference,
        poojaId: pooja.id,
        poojaName: pooja.name,
        poojaPriceLabel: priceLabel,
        customerName: input.customerName,
        phone: input.phone,
        email: input.email || undefined,
        preferredDate: input.preferredDate,
        location: input.location,
        requirements: input.requirements || undefined,
        status: "New",
        createdAt: now,
        updatedAt: now,
      };

      store.poojaBookings = store.poojaBookings || [];
      store.poojaBookings.unshift(booking);

      const waDigits = sanitizeWhatsApp(store.settings.contact.whatsapp);
      const waText = encodeURIComponent(
        `Namaste Guruji,\nI have submitted a Pooja booking enquiry.\nRef: ${reference}\nPooja: ${pooja.name} (${priceLabel})\nName: ${input.customerName}\nPhone: ${input.phone}\nPreferred Date: ${input.preferredDate}\nLocation: ${input.location}${
          input.requirements ? `\nNotes: ${input.requirements}` : ""
        }`
      );

      return {
        status: 201 as const,
        booking,
        whatsappUrl: waDigits ? `https://wa.me/${waDigits}?text=${waText}` : null,
      };
    });

    if ("error" in outcome) {
      return NextResponse.json({ error: outcome.error }, { status: outcome.status });
    }
    return NextResponse.json(outcome, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Server error saving enquiry." }, { status: 500 });
  }
}

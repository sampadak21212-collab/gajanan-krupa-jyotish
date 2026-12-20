import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { updateStoreAsync } from "@/lib/store";
import { generateRef } from "@/lib/utils";
import { signPaymentPayload } from "@/lib/auth";
import type { GemstoneOrder, PaymentRecord } from "@/lib/types";

const orderSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(20),
  email: z.string().trim().email().optional().or(z.literal("")),
  address: z.string().trim().min(6).max(500),
  city: z.string().trim().min(2).max(80),
  pincode: z.string().trim().regex(/^\d{6}$/),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
  preferredLanguage: z.enum(["mr", "hi", "en"]),
  paymentMethod: z.enum(["razorpay_mock", "upi_manual", "order_request"]),
  upiRef: z.string().trim().max(64).optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order details", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;
    if (input.paymentMethod === "upi_manual" && !input.upiRef) {
      return NextResponse.json(
        { error: "UPI reference is required for manual verification" },
        { status: 400 }
      );
    }

    const outcome = await updateStoreAsync((store) => {
      const product = store.gemstones.find((g) => g.id === input.productId && g.published);
      if (!product || product.stockStatus === "out_of_stock") {
        return { error: "Gemstone is currently unavailable.", status: 404 as const };
      }

      const variant = product.variants.find((v) => v.id === input.variantId);
      if (!variant) {
        return { error: "Selected weight variant not found.", status: 404 as const };
      }
      if (variant.stockQty < input.quantity) {
        return { error: "Insufficient stock for selected weight.", status: 409 as const };
      }

      // Server-side calculation — never trust client prices
      const subtotal = variant.price * input.quantity;
      const shipping =
        subtotal >= store.settings.freeShippingAbove ? 0 : store.settings.shippingCharge;
      const total = subtotal + shipping;

      const id = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const reference = generateRef("GEM");
      const paymentId = `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const internalPayRef = generateRef("PAY");
      const now = new Date().toISOString();

      const paymentStatus =
        input.paymentMethod === "upi_manual"
          ? ("Payment Verification Required" as const)
          : ("Pending" as const);

      const order: GemstoneOrder = {
        id,
        reference,
        productId: product.id,
        productName: product.name.en,
        variantId: variant.id,
        variantLabel: `${variant.weight} ${variant.unit}`,
        quantity: input.quantity,
        subtotal,
        shipping,
        total,
        customerName: input.customerName,
        phone: input.phone,
        email: input.email || undefined,
        address: input.address,
        city: input.city,
        pincode: input.pincode,
        notes: input.notes || undefined,
        preferredLanguage: input.preferredLanguage,
        paymentMethod: input.paymentMethod,
        paymentStatus,
        orderStatus: "Order Requested",
        paymentRef: input.upiRef || undefined,
        createdAt: now,
      };

      const paymentRecord: PaymentRecord = {
        id: paymentId,
        internalRef: internalPayRef,
        providerRef: input.upiRef || `ord_mock_${internalPayRef}`,
        method: input.paymentMethod,
        entityType: "gemstone",
        entityId: id,
        entityRef: reference,
        customerName: input.customerName,
        amount: total,
        currency: "INR",
        status: paymentStatus,
        verifiedServerSide: false,
        createdAt: now,
        updatedAt: now,
      };

      store.orders.unshift(order);
      store.payments.unshift(paymentRecord);

      const webhookToken = signPaymentPayload(
        JSON.stringify({ paymentId, amount: total, entityRef: reference })
      );

      return {
        status: 201 as const,
        order,
        payment: {
          id: paymentId,
          internalRef: internalPayRef,
          amount: total,
          status: paymentStatus,
          webhookToken,
        },
      };
    });

    if ("error" in outcome) {
      return NextResponse.json(outcome, { status: outcome.status });
    }
    return NextResponse.json(outcome, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Server error processing order" }, { status: 500 });
  }
}

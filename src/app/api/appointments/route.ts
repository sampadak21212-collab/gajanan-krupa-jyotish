import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getSlotsForDate, updateStoreAsync } from "@/lib/store";
import { generateRef } from "@/lib/utils";
import { signPaymentPayload } from "@/lib/auth";
import type { Appointment, PaymentRecord } from "@/lib/types";

const appointmentSchema = z.object({
  serviceId: z.string().min(1),
  mode: z.enum(["online", "offline"]),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  slot: z.string().regex(/^\d{2}:\d{2}$/),
  customerName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(20),
  email: z.string().trim().email().optional().or(z.literal("")),
  preferredLanguage: z.enum(["mr", "hi", "en"]),
  purpose: z.string().trim().max(1000).optional().or(z.literal("")),
  birthDetails: z.string().trim().max(300).optional().or(z.literal("")),
  isExistingCustomer: z.boolean().optional(),
  paymentMethod: z.enum(["razorpay_mock", "upi_manual"]),
  upiRef: z.string().trim().max(64).optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = appointmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid booking details", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;

    const outcome = await updateStoreAsync((store) => {
      const service = store.services.find((s) => s.id === input.serviceId && s.active);
      if (!service) {
        return { error: "Selected consultation service is unavailable.", status: 404 as const };
      }

      const dayInfo = getSlotsForDate(store, input.date);
      if (dayInfo.isClosed || dayInfo.isBlocked) {
        return { error: "Selected date is unavailable for bookings.", status: 409 as const };
      }
      const slotInfo = dayInfo.slots.find((s) => s.slot === input.slot);
      if (!slotInfo || !slotInfo.available) {
        return {
          error: "DOUBLE_BOOKING",
          message: "This slot is already reserved. Please select another time.",
          status: 409 as const,
        };
      }

      // Compute fee strictly on the server
      const baseFee = input.mode === "online" ? service.onlineFee : service.offlineFee;
      const isFree = Boolean(service.existingCustomerFree && input.isExistingCustomer);
      const fee = isFree ? 0 : baseFee;

      if (!isFree && input.paymentMethod === "upi_manual" && !input.upiRef) {
        return {
          error: "UPI reference is required for manual verification",
          status: 400 as const,
        };
      }

      const id = `apt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const reference = generateRef("APT");
      const paymentId = `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const internalPayRef = generateRef("PAY");
      const now = new Date().toISOString();

      const paymentStatus = isFree
        ? ("Paid" as const)
        : input.paymentMethod === "upi_manual"
        ? ("Payment Verification Required" as const)
        : ("Pending" as const);

      const appointment: Appointment = {
        id,
        reference,
        serviceId: service.id,
        serviceName: service.name.en,
        mode: input.mode,
        date: input.date,
        slot: input.slot,
        customerName: input.customerName,
        phone: input.phone,
        email: input.email || undefined,
        preferredLanguage: input.preferredLanguage,
        purpose: input.purpose || undefined,
        birthDetails: input.birthDetails || undefined,
        fee,
        paymentMethod: input.paymentMethod,
        paymentStatus,
        bookingStatus: "Pending",
        visitInstructions:
          input.mode === "offline"
            ? store.settings.contact.visitInstructions[input.preferredLanguage]
            : undefined,
        paymentRef: input.upiRef || undefined,
        createdAt: now,
      };

      const paymentRecord: PaymentRecord = {
        id: paymentId,
        internalRef: internalPayRef,
        providerRef: isFree ? "FREE_EXISTING_CUSTOMER" : input.upiRef || `ord_mock_${internalPayRef}`,
        method: input.paymentMethod,
        entityType: "appointment",
        entityId: id,
        entityRef: reference,
        customerName: input.customerName,
        amount: fee,
        currency: "INR",
        status: paymentStatus,
        verifiedServerSide: isFree,
        createdAt: now,
        updatedAt: now,
      };

      store.appointments.unshift(appointment);
      store.payments.unshift(paymentRecord);

      const webhookToken = signPaymentPayload(
        JSON.stringify({ paymentId, amount: fee, entityRef: reference })
      );

      return {
        status: 201 as const,
        appointment,
        payment: {
          id: paymentId,
          internalRef: internalPayRef,
          amount: fee,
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
    return NextResponse.json({ error: "Server error processing booking" }, { status: 500 });
  }
}

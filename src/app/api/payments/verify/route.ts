import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { updateStoreAsync } from "@/lib/store";
import { verifyPaymentSignature } from "@/lib/auth";

const verifySchema = z.object({
  paymentId: z.string().min(1),
  webhookToken: z.string().min(1),
  outcome: z.enum(["success", "failure"]),
});

/**
 * Simulates signed server-side payment gateway webhook verification (Razorpay pattern).
 * In production, replace with Razorpay webhook handler verifying `x-razorpay-signature`.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid verification request" }, { status: 400 });
    }

    const { paymentId, webhookToken, outcome } = parsed.data;

    const result = await updateStoreAsync((store) => {
      const payment = store.payments.find((p) => p.id === paymentId);
      if (!payment) {
        return { error: "Payment record not found", status: 404 as const };
      }

      const expectedPayload = JSON.stringify({
        paymentId: payment.id,
        amount: payment.amount,
        entityRef: payment.entityRef,
      });

      if (!verifyPaymentSignature(expectedPayload, webhookToken)) {
        return { error: "Invalid payment signature", status: 403 as const };
      }

      const now = new Date().toISOString();
      const newStatus = outcome === "success" ? "Paid" : "Failed";
      payment.status = newStatus;
      payment.verifiedServerSide = true;
      payment.providerRef =
        outcome === "success"
          ? `pay_rzp_${Date.now().toString(36)}`
          : `pay_fail_${Date.now().toString(36)}`;
      payment.updatedAt = now;

      // Sync linked booking/enrolment/order record
      if (payment.entityType === "appointment") {
        const apt = store.appointments.find((a) => a.id === payment.entityId);
        if (apt) {
          apt.paymentStatus = newStatus;
          apt.paymentRef = payment.providerRef;
          if (outcome === "success") {
            apt.bookingStatus = "Confirmed";
          }
        }
      } else if (payment.entityType === "course") {
        const enr = store.enrolments.find((e) => e.id === payment.entityId);
        if (enr) {
          enr.paymentStatus = newStatus;
          enr.paymentRef = payment.providerRef;
          if (outcome === "success") {
            enr.enrolmentStatus = "Confirmed";
          }
        }
      } else if (payment.entityType === "gemstone") {
        const ord = store.orders.find((o) => o.id === payment.entityId);
        if (ord) {
          ord.paymentStatus = newStatus;
          ord.paymentRef = payment.providerRef;
          if (outcome === "success") {
            ord.orderStatus = "Confirmed";
          }
        }
      }

      return { status: 200 as const, payment };
    });

    if ("error" in result) {
      return NextResponse.json(result, { status: result.status });
    }
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: "Verification error" }, { status: 500 });
  }
}

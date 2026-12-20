import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { updateStoreAsync } from "@/lib/store";
import { generateRef } from "@/lib/utils";
import { signPaymentPayload } from "@/lib/auth";
import type { CourseEnrolment, PaymentRecord } from "@/lib/types";

const enrolSchema = z.object({
  courseId: z.string().min(1),
  studentName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(20),
  email: z.string().trim().email().optional().or(z.literal("")),
  preferredLanguage: z.enum(["mr", "hi", "en"]),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
  paymentMethod: z.enum(["razorpay_mock", "upi_manual"]),
  upiRef: z.string().trim().max(64).optional().or(z.literal("")),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = enrolSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid enrolment data", details: parsed.error.flatten() },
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
      const course = store.courses.find((c) => c.id === input.courseId && c.published);
      if (!course) {
        return { error: "Course not found.", status: 404 as const };
      }
      if (course.enrolledSeats >= course.totalSeats) {
        return { error: "This batch is currently full.", status: 409 as const };
      }

      const id = `enr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const reference = generateRef("CRS");
      const paymentId = `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const internalPayRef = generateRef("PAY");
      const now = new Date().toISOString();

      const paymentStatus =
        input.paymentMethod === "upi_manual"
          ? ("Payment Verification Required" as const)
          : ("Pending" as const);

      const enrolment: CourseEnrolment = {
        id,
        reference,
        courseId: course.id,
        courseTitle: course.title.en,
        studentName: input.studentName,
        phone: input.phone,
        email: input.email || undefined,
        preferredLanguage: input.preferredLanguage,
        notes: input.notes || undefined,
        amount: course.fee,
        paymentMethod: input.paymentMethod,
        paymentStatus,
        enrolmentStatus: "Pending",
        paymentRef: input.upiRef || undefined,
        createdAt: now,
      };

      const paymentRecord: PaymentRecord = {
        id: paymentId,
        internalRef: internalPayRef,
        providerRef: input.upiRef || `ord_mock_${internalPayRef}`,
        method: input.paymentMethod,
        entityType: "course",
        entityId: id,
        entityRef: reference,
        customerName: input.studentName,
        amount: course.fee,
        currency: "INR",
        status: paymentStatus,
        verifiedServerSide: false,
        createdAt: now,
        updatedAt: now,
      };

      course.enrolledSeats += 1;
      store.enrolments.unshift(enrolment);
      store.payments.unshift(paymentRecord);

      const webhookToken = signPaymentPayload(
        JSON.stringify({ paymentId, amount: course.fee, entityRef: reference })
      );

      return {
        status: 201 as const,
        enrolment,
        payment: {
          id: paymentId,
          internalRef: internalPayRef,
          amount: course.fee,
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
    return NextResponse.json({ error: "Server error processing enrolment" }, { status: 500 });
  }
}

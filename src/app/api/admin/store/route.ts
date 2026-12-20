import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { readStoreAsync } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const store = await readStoreAsync();
  const stats = {
    newAppointments: store.appointments.filter((a) => a.bookingStatus === "Pending").length,
    confirmedAppointments: store.appointments.filter((a) => a.bookingStatus === "Confirmed").length,
    courseEnrolments: store.enrolments.length,
    gemstoneOrders: store.orders.length,
    pendingPayments: store.payments.filter(
      (p) => p.status === "Pending" || p.status === "Payment Verification Required"
    ).length,
    pendingFeedback: store.feedback.filter((f) => f.status === "Pending Review").length,
    totalPaidRevenue: store.payments
      .filter((p) => p.status === "Paid")
      .reduce((sum, p) => sum + p.amount, 0),
  };

  // Never expose password hashes
  const { admins: _admins, ...rest } = store;
  return NextResponse.json({ ...rest, stats, adminUser: session });
}

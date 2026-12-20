"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  CalendarCheck2,
  BookOpen,
  Gem,
  CreditCard,
  Image as ImageIcon,
  Settings,
  LogOut,
  ArrowLeft,
  ShieldCheck,
  Loader2,
  CheckCircle2,
  Search,
  Flame,
  Sparkles,
} from "lucide-react";
import type {
  Appointment,
  AppointmentStatus,
  AvailabilityConfig,
  Course,
  CourseEnrolment,
  Feedback,
  GalleryItem,
  GemstoneOrder,
  GemstoneProduct,
  PaymentRecord,
  PaymentStatus,
  ServiceType,
  SiteSettings,
  YouTubeVideo,
} from "@/lib/types";
import { formatDateShort, formatINR, formatSlotLabel } from "@/lib/utils";
import { AnimatedLogo } from "../AnimatedLogo";
import { AdminCoursesTab, AdminGemstonesTab } from "./AdminCatalogTabs";
import { AdminMediaTab, AdminSettingsTab } from "./AdminMediaSettingsTabs";
import { AdminPoojaTab } from "./AdminPoojaTab";
import { AdminServicesTab } from "./AdminServicesTab";

interface AdminStoreResponse {
  settings: SiteSettings;
  services: ServiceType[];
  courses: Course[];
  enrolments: CourseEnrolment[];
  gemstones: GemstoneProduct[];
  orders: GemstoneOrder[];
  availability: AvailabilityConfig;
  appointments: Appointment[];
  payments: PaymentRecord[];
  feedback: Feedback[];
  youtubeVideos: YouTubeVideo[];
  gallery: GalleryItem[];
  stats: {
    newAppointments: number;
    confirmedAppointments: number;
    courseEnrolments: number;
    gemstoneOrders: number;
    pendingPayments: number;
    pendingFeedback: number;
    totalPaidRevenue: number;
  };
  adminUser: { name: string; email: string; role: string };
}

type TabKey =
  | "dashboard"
  | "appointments"
  | "services"
  | "pooja"
  | "courses"
  | "gemstones"
  | "payments"
  | "media"
  | "settings";

export function AdminClient() {
  const [checking, setChecking] = useState(true);
  const [data, setData] = useState<AdminStoreResponse | null>(null);
  const [tab, setTab] = useState<TabKey>("dashboard");
  const [toast, setToast] = useState<string | null>(null);

  // Login form
  const [email, setEmail] = useState("admin@gajanankrupa.local");
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Filters
  const [aptSearch, setAptSearch] = useState("");
  const [aptFilter, setAptFilter] = useState("ALL");
  const [blockedDateInput, setBlockedDateInput] = useState("");

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const loadStore = useCallback(async () => {
    const res = await fetch("/api/admin/store", { cache: "no-store" });
    if (res.status === 401) {
      setData(null);
      setChecking(false);
      return;
    }
    if (res.ok) {
      setData((await res.json()) as AdminStoreResponse);
    }
    setChecking(false);
  }, []);

  useEffect(() => {
    loadStore();
  }, [loadStore]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginErr("");
    setLoggingIn(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginErr(json.error || "Invalid credentials");
        return;
      }
      await loadStore();
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setData(null);
    setPassword("");
  };

  const updateAppointment = async (
    id: string,
    patch: {
      bookingStatus?: AppointmentStatus;
      meetingLink?: string;
      visitInstructions?: string;
    }
  ) => {
    const res = await fetch(`/api/admin/appointments/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      notify("Appointment updated.");
      await loadStore();
    }
  };

  const updatePaymentStatus = async (id: string, status: PaymentStatus) => {
    const res = await fetch(`/api/admin/payments/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Payment marked ${status}.`);
      await loadStore();
    }
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cosmos-950">
        <Loader2 className="h-8 w-8 animate-spin text-gold-300" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-cosmos-950 p-4">
        <div className="glass-card w-full max-w-md rounded-3xl p-8">
          <div className="flex flex-col items-center text-center">
            <AnimatedLogo size="md" isPlaceholder />
            <h1 className="font-display mt-4 text-2xl font-bold text-gold-foil">
              Owner Admin Portal
            </h1>
            <p className="mt-1 text-xs text-ivory/65">
              Gajanan Krupa Jyotish • Secure Management System
            </p>
          </div>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs text-gold-200/80">Admin Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950 px-3.5 py-2.5 text-sm text-ivory focus:border-gold-300 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gold-200/80">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950 px-3.5 py-2.5 text-sm text-ivory focus:border-gold-300 focus:outline-none"
              />
            </div>
            {loginErr && (
              <p className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                {loginErr}
              </p>
            )}
            <button
              type="submit"
              disabled={loggingIn}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 py-3 text-sm font-bold text-cosmos-950 hover:brightness-110 disabled:opacity-60"
            >
              {loggingIn ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
              Sign In to Admin Panel
            </button>
          </form>

          <div className="mt-5 rounded-xl border border-gold-300/20 bg-gold-400/10 p-3 text-[11px] text-gold-100/85">
            <p className="font-semibold text-gold-200">Default Local Dev Credentials:</p>
            <p className="mt-0.5 font-mono">admin@gajanankrupa.local / Gajanan@2026</p>
          </div>

          <Link
            href="/"
            className="mt-5 flex items-center justify-center gap-1.5 text-xs text-ivory/65 hover:text-gold-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Website
          </Link>
        </div>
      </div>
    );
  }

  const navItems: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "appointments", label: "Appointments", icon: CalendarCheck2 },
    { key: "services", label: "Services", icon: Sparkles },
    { key: "pooja", label: "Pooja Services", icon: Flame },
    { key: "courses", label: "Courses", icon: BookOpen },
    { key: "gemstones", label: "Gemstones", icon: Gem },
    { key: "payments", label: "Payments", icon: CreditCard },
    { key: "media", label: "Media & Reviews", icon: ImageIcon },
    { key: "settings", label: "Settings", icon: Settings },
  ];

  const filteredAppointments = data.appointments.filter((a) => {
    const matchStatus = aptFilter === "ALL" || a.bookingStatus === aptFilter;
    const q = aptSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      a.customerName.toLowerCase().includes(q) ||
      a.reference.toLowerCase().includes(q) ||
      a.phone.includes(q);
    return matchStatus && matchQ;
  });

  return (
    <div className="min-h-screen bg-cosmos-950 text-ivory">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-gold-300/20 bg-cosmos-950/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <AnimatedLogo
              logoUrl={data.settings.logoUrl}
              isPlaceholder={data.settings.logoIsPlaceholder}
              size="sm"
            />
            <div>
              <p className="font-display text-sm font-bold text-gold-foil sm:text-base">
                Gajanan Krupa Jyotish — Admin
              </p>
              <p className="text-[11px] text-ivory/55">{data.adminUser.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-gold-300/30 px-3 py-1.5 text-xs text-gold-200 hover:bg-gold-400/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Live Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/35 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row">
        {/* Sidebar Tabs */}
        <aside className="flex shrink-0 gap-1.5 overflow-x-auto pb-2 lg:w-56 lg:flex-col lg:pb-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                  active
                    ? "border-gold-200/70 bg-gold-400/20 text-gold-100"
                    : "border-transparent text-ivory/70 hover:border-gold-300/20 hover:bg-cosmos-900 hover:text-gold-200"
                }`}
              >
                <Icon className="h-4 w-4 text-gold-300" />
                {item.label}
              </button>
            );
          })}
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1">
          {tab === "dashboard" && (
            <div className="space-y-6">
              <h1 className="font-display text-2xl font-bold text-gold-foil">
                Operations Dashboard
              </h1>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[
                  { label: "New Appointments", value: data.stats.newAppointments, tone: "text-amber-300" },
                  { label: "Confirmed Appointments", value: data.stats.confirmedAppointments, tone: "text-emerald-300" },
                  { label: "Course Enrolments", value: data.stats.courseEnrolments, tone: "text-gold-200" },
                  { label: "Gemstone Orders", value: data.stats.gemstoneOrders, tone: "text-gold-200" },
                  { label: "Pending Payments", value: data.stats.pendingPayments, tone: "text-saffron-400" },
                  { label: "Pending Feedback", value: data.stats.pendingFeedback, tone: "text-sky-300" },
                ].map((card) => (
                  <div key={card.label} className="glass-card rounded-2xl p-5">
                    <p className="text-[11px] uppercase tracking-wider text-ivory/60">
                      {card.label}
                    </p>
                    <p className={`font-display mt-2 text-3xl font-bold ${card.tone}`}>
                      {card.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="glass-card flex items-center justify-between rounded-2xl p-5">
                <div>
                  <p className="text-xs uppercase tracking-wider text-ivory/60">
                    Total Verified Revenue
                  </p>
                  <p className="font-display mt-1 text-3xl font-bold text-gold-foil">
                    {formatINR(data.stats.totalPaidRevenue)}
                  </p>
                </div>
                <CheckCircle2 className="h-10 w-10 text-emerald-400/70" />
              </div>

              <div className="glass-card overflow-hidden rounded-2xl">
                <div className="border-b border-gold-300/20 px-5 py-3">
                  <h2 className="font-display text-base font-bold text-gold-100">
                    Recent Appointments
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-cosmos-950/70 text-[10px] uppercase text-gold-200/70">
                      <tr>
                        <th className="px-4 py-3">Ref</th>
                        <th className="px-4 py-3">Client</th>
                        <th className="px-4 py-3">Date & Slot</th>
                        <th className="px-4 py-3">Mode</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold-300/10">
                      {data.appointments.slice(0, 6).map((a) => (
                        <tr key={a.id}>
                          <td className="px-4 py-3 font-mono text-gold-200">{a.reference}</td>
                          <td className="px-4 py-3">{a.customerName}</td>
                          <td className="px-4 py-3">
                            {formatDateShort(a.date)} • {formatSlotLabel(a.slot)}
                          </td>
                          <td className="px-4 py-3 uppercase">{a.mode}</td>
                          <td className="px-4 py-3">{a.bookingStatus}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === "appointments" && (
            <div className="space-y-6">
              <h2 className="font-display text-2xl font-bold text-gold-foil">
                Appointments & Slot Availability
              </h2>

              {/* Filters */}
              <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gold-300/60" />
                  <input
                    placeholder="Search client, phone or ref..."
                    value={aptSearch}
                    onChange={(e) => setAptSearch(e.target.value)}
                    className="w-full rounded-xl border border-gold-300/25 bg-cosmos-900 py-2 pl-9 pr-3 text-xs text-ivory"
                  />
                </div>
                <select
                  value={aptFilter}
                  onChange={(e) => setAptFilter(e.target.value)}
                  className="rounded-xl border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </div>

              <div className="space-y-3">
                {filteredAppointments.map((a) => (
                  <div key={a.id} className="glass-card rounded-2xl p-4 text-xs">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-gold-300">{a.reference}</p>
                        <p className="font-display text-base font-bold text-ivory">
                          {a.customerName} ({a.phone})
                        </p>
                        <p className="text-ivory/70">
                          {a.serviceName} • {a.mode.toUpperCase()} • {formatDateShort(a.date)} @{" "}
                          {formatSlotLabel(a.slot)} • {formatINR(a.fee)} ({a.paymentStatus})
                        </p>
                        {a.birthDetails && (
                          <p className="mt-1 text-gold-200/75">Birth: {a.birthDetails}</p>
                        )}
                      </div>
                      <select
                        value={a.bookingStatus}
                        onChange={(e) =>
                          updateAppointment(a.id, {
                            bookingStatus: e.target.value as AppointmentStatus,
                          })
                        }
                        className="rounded-lg border border-gold-300/30 bg-cosmos-950 px-3 py-1.5 text-xs text-ivory"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                        <option value="Rejected">Rejected</option>
                      </select>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {a.mode === "online" ? (
                        <input
                          defaultValue={a.meetingLink || ""}
                          placeholder="Online Meeting Link (Google Meet / Zoom)"
                          onBlur={(e) =>
                            e.target.value !== (a.meetingLink || "") &&
                            updateAppointment(a.id, { meetingLink: e.target.value })
                          }
                          className="flex-1 rounded-lg border border-gold-300/20 bg-cosmos-950 px-3 py-1.5 text-xs text-ivory"
                        />
                      ) : (
                        <input
                          defaultValue={a.visitInstructions || ""}
                          placeholder="Offline visit instructions"
                          onBlur={(e) =>
                            e.target.value !== (a.visitInstructions || "") &&
                            updateAppointment(a.id, { visitInstructions: e.target.value })
                          }
                          className="flex-1 rounded-lg border border-gold-300/20 bg-cosmos-950 px-3 py-1.5 text-xs text-ivory"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Availability Config */}
              <div className="glass-card rounded-2xl p-5">
                <h3 className="font-display text-base font-bold text-gold-100">
                  Manage Blocked Dates & Hours
                </h3>
                <p className="mt-1 text-xs text-ivory/65">
                  Current hours: {data.availability.startTime} – {data.availability.endTime} (
                  {data.availability.slotDurationMinutes} min slots)
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <input
                    type="date"
                    value={blockedDateInput}
                    onChange={(e) => setBlockedDateInput(e.target.value)}
                    className="rounded-lg border border-gold-300/25 bg-cosmos-950 px-3 py-1.5 text-xs text-ivory"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      if (!blockedDateInput) return;
                      const next = Array.from(
                        new Set([...data.availability.blockedDates, blockedDateInput])
                      );
                      await fetch("/api/admin/availability", {
                        method: "PUT",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          availability: { ...data.availability, blockedDates: next },
                        }),
                      });
                      setBlockedDateInput("");
                      notify("Date blocked!");
                      await loadStore();
                    }}
                    className="rounded-lg bg-gold-400 px-3 py-1.5 text-xs font-bold text-cosmos-950"
                  >
                    Block Date
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {data.availability.blockedDates.map((d) => (
                    <span
                      key={d}
                      className="inline-flex items-center gap-2 rounded-full border border-rose-400/35 bg-rose-500/10 px-3 py-1 text-xs text-rose-200"
                    >
                      {d}
                      <button
                        type="button"
                        onClick={async () => {
                          const next = data.availability.blockedDates.filter((x) => x !== d);
                          await fetch("/api/admin/availability", {
                            method: "PUT",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({
                              availability: { ...data.availability, blockedDates: next },
                            }),
                          });
                          notify("Date unblocked.");
                          await loadStore();
                        }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "services" && (
            <AdminServicesTab notify={notify} onParentRefresh={loadStore} />
          )}

          {tab === "pooja" && <AdminPoojaTab notify={notify} />}

          {tab === "courses" && (
            <AdminCoursesTab
              courses={data.courses}
              enrolments={data.enrolments}
              onRefresh={loadStore}
              notify={notify}
            />
          )}

          {tab === "gemstones" && (
            <AdminGemstonesTab
              gemstones={data.gemstones}
              orders={data.orders}
              onRefresh={loadStore}
              notify={notify}
            />
          )}

          {tab === "payments" && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-gold-foil">
                Payment & Transaction Records
              </h2>
              <p className="text-xs text-ivory/65">
                Card numbers and UPI PINs are never stored. Use the status dropdown to verify manual UPI transfers or record refunds.
              </p>
              <div className="glass-card overflow-hidden rounded-2xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-cosmos-950/70 text-[10px] uppercase text-gold-200/70">
                      <tr>
                        <th className="px-4 py-3">Internal / Provider Ref</th>
                        <th className="px-4 py-3">Linked Booking</th>
                        <th className="px-4 py-3">Customer</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Verified</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold-300/10">
                      {data.payments.map((p) => (
                        <tr key={p.id}>
                          <td className="px-4 py-3">
                            <p className="font-mono text-gold-200">{p.internalRef}</p>
                            <p className="font-mono text-[10px] text-ivory/50">{p.providerRef}</p>
                          </td>
                          <td className="px-4 py-3">
                            <span className="uppercase text-[10px] text-gold-300">
                              {p.entityType}
                            </span>{" "}
                            <span className="font-mono">{p.entityRef}</span>
                          </td>
                          <td className="px-4 py-3">{p.customerName}</td>
                          <td className="px-4 py-3 font-semibold text-gold-200">
                            {formatINR(p.amount)}
                          </td>
                          <td className="px-4 py-3">
                            {p.verifiedServerSide ? (
                              <span className="text-emerald-300">Yes</span>
                            ) : (
                              <span className="text-amber-300">Pending</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <select
                              value={p.status}
                              onChange={(e) =>
                                updatePaymentStatus(p.id, e.target.value as PaymentStatus)
                              }
                              className="rounded-lg border border-gold-300/25 bg-cosmos-950 px-2 py-1 text-[11px] text-ivory"
                            >
                              <option value="Pending">Pending</option>
                              <option value="Paid">Paid</option>
                              <option value="Failed">Failed</option>
                              <option value="Refunded">Refunded</option>
                              <option value="Payment Verification Required">
                                Verification Required
                              </option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === "media" && (
            <AdminMediaTab
              gallery={data.gallery}
              youtubeVideos={data.youtubeVideos}
              feedback={data.feedback}
              onRefresh={loadStore}
              notify={notify}
            />
          )}

          {tab === "settings" && (
            <AdminSettingsTab
              settings={data.settings}
              onRefresh={loadStore}
              notify={notify}
            />
          )}
        </main>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-full border border-emerald-400/45 bg-cosmos-950/95 px-5 py-2.5 text-xs font-semibold text-emerald-200 shadow-2xl backdrop-blur">
          {toast}
        </div>
      )}
    </div>
  );
}

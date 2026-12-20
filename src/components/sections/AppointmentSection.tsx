"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Video,
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import type {
  ConsultationMode,
  Locale,
  PaymentStatus,
  ServiceType,
  SiteSettings,
} from "@/lib/types";
import { useLanguage } from "../LanguageProvider";
import { PaymentModal, type PendingPaymentSession } from "../PaymentModal";
import {
  formatDateShort,
  formatINR,
  formatSlotLabel,
  getNextDaysISO,
  loc,
} from "@/lib/utils";
import { LOCALE_LABELS } from "@/lib/i18n";

interface SlotState {
  slot: string;
  available: boolean;
  reason?: "booked" | "blocked" | "closed";
}

interface AppointmentSectionProps {
  services: ServiceType[];
  settings: SiteSettings;
  preselectedServiceId?: string | null;
  onDataChange: () => void;
}

export function AppointmentSection({
  services,
  settings,
  preselectedServiceId,
  onDataChange,
}: AppointmentSectionProps) {
  const { locale, t } = useLanguage();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [mode, setMode] = useState<ConsultationMode>("online");
  const [serviceId, setServiceId] = useState<string>(services[0]?.id || "");
  const [date, setDate] = useState<string>(() => getNextDaysISO(1)[0]);
  const [slot, setSlot] = useState<string>("");

  const [slots, setSlots] = useState<SlotState[]>([]);
  const [dayClosed, setDayClosed] = useState(false);
  const [dayBlocked, setDayBlocked] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [preferredLanguage, setPreferredLanguage] = useState<Locale>(locale);
  const [birthDetails, setBirthDetails] = useState("");
  const [purpose, setPurpose] = useState("");
  const [isExistingCustomer, setIsExistingCustomer] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"razorpay_mock" | "upi_manual">(
    "razorpay_mock"
  );
  const [upiRef, setUpiRef] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [paymentSession, setPaymentSession] = useState<PendingPaymentSession | null>(null);
  const [confirmed, setConfirmed] = useState<{
    reference: string;
    date: string;
    slot: string;
    mode: ConsultationMode;
    status: PaymentStatus;
  } | null>(null);

  const dateChoices = getNextDaysISO(14);
  const activeService = services.find((s) => s.id === serviceId) || services[0];
  const isFreeBooking = Boolean(activeService?.existingCustomerFree && isExistingCustomer);
  const baseFee = activeService
    ? mode === "online"
      ? activeService.onlineFee
      : activeService.offlineFee
    : 0;
  const currentFee = isFreeBooking ? 0 : baseFee;

  useEffect(() => {
    if (preselectedServiceId && services.some((s) => s.id === preselectedServiceId)) {
      setServiceId(preselectedServiceId);
      setStep(2);
      setConfirmed(null);
    }
  }, [preselectedServiceId, services]);

  const fetchSlots = async (targetDate: string) => {
    setLoadingSlots(true);
    setSlot("");
    try {
      const res = await fetch(`/api/appointments/availability?date=${targetDate}`);
      const data = await res.json();
      setSlots(data.slots || []);
      setDayClosed(Boolean(data.isClosed));
      setDayBlocked(Boolean(data.isBlocked));
    } catch {
      setSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    fetchSlots(date);
  }, [date]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!slot) return setError(t.validation.selectSlot);
    if (customerName.trim().length < 2) return setError(t.validation.required);
    if (phone.replace(/\D/g, "").length < 10) return setError(t.validation.invalidPhone);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return setError(t.validation.invalidEmail);
    if (!isFreeBooking && paymentMethod === "upi_manual" && upiRef.trim().length < 6)
      return setError(t.validation.upiRefRequired);

    setSubmitting(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: activeService.id,
          mode,
          date,
          slot,
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          preferredLanguage,
          birthDetails: birthDetails.trim(),
          purpose: purpose.trim(),
          isExistingCustomer: Boolean(activeService?.existingCustomerFree && isExistingCustomer),
          paymentMethod,
          upiRef: upiRef.trim(),
        }),
      });
      const data = await res.json();
      if (res.status === 409 && data.error === "DOUBLE_BOOKING") {
        setError(t.appointment.doubleBookError);
        fetchSlots(date);
        setStep(3);
        return;
      }
      if (!res.ok) {
        setError(data.error || t.validation.genericError);
        return;
      }

      if (data.payment.amount > 0 && paymentMethod === "razorpay_mock") {
        setPaymentSession({
          paymentId: data.payment.id,
          internalRef: data.payment.internalRef,
          webhookToken: data.payment.webhookToken,
          amount: data.payment.amount,
          entityRef: data.appointment.reference,
          title: `${loc(activeService.name, locale)} (${mode.toUpperCase()})`,
          method: "razorpay_mock",
          initialStatus: "Pending",
        });
      } else {
        setConfirmed({
          reference: data.appointment.reference,
          date: data.appointment.date,
          slot: data.appointment.slot,
          mode: data.appointment.mode,
          status: data.payment.status,
        });
        fetchSlots(date);
        onDataChange();
      }
    } catch {
      setError(t.validation.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  const resetWizard = () => {
    setConfirmed(null);
    setStep(1);
    setCustomerName("");
    setPhone("");
    setEmail("");
    setBirthDetails("");
    setPurpose("");
    setUpiRef("");
    fetchSlots(date);
  };

  const stepLabels = [
    t.appointment.stepMode,
    t.appointment.stepService,
    t.appointment.stepSlot,
    t.appointment.stepDetails,
  ];

  return (
    <section id="appointment" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
            {t.appointment.eyebrow}
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold text-gold-foil sm:text-4xl">
            {t.appointment.title}
          </h2>
          <p className="mt-3 text-sm text-ivory/75">{t.appointment.subtitle}</p>
        </div>

        <div className="glass-card rounded-3xl p-6 sm:p-8">
          {confirmed ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-400" />
              <h3 className="font-display mt-4 text-2xl font-bold text-gold-foil">
                {t.appointment.successTitle}
              </h3>
              <p className="mx-auto mt-2 max-w-lg text-sm text-ivory/80">
                {confirmed.mode === "online"
                  ? t.appointment.successMsgOnline
                  : t.appointment.successMsgOffline}
              </p>

              <div className="mx-auto mt-6 max-w-md space-y-2 rounded-2xl border border-gold-300/25 bg-cosmos-950/75 p-5 text-left text-xs">
                <div className="flex justify-between">
                  <span className="text-ivory/60">{t.courses.refLabel}</span>
                  <span className="font-mono font-bold text-gold-200">{confirmed.reference}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ivory/60">Date & Slot</span>
                  <span className="font-semibold text-ivory">
                    {formatDateShort(confirmed.date, locale)} • {formatSlotLabel(confirmed.slot)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ivory/60">Mode</span>
                  <span className="uppercase text-gold-200">{confirmed.mode}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ivory/60">Payment Status</span>
                  <span className="font-semibold text-emerald-300">
                    {t.payment.statuses[confirmed.status]}
                  </span>
                </div>
              </div>

              <div className="mx-auto mt-4 max-w-md rounded-xl border border-gold-300/20 bg-gold-400/10 p-4 text-left text-xs text-ivory/85">
                {confirmed.mode === "online" ? (
                  <p>{t.appointment.meetingNote}</p>
                ) : (
                  <>
                    <p className="font-semibold text-gold-200">{t.appointment.visitLabel}</p>
                    <p className="mt-1">{loc(settings.contact.address, locale)}</p>
                    <p className="mt-1 text-ivory/70">
                      {loc(settings.contact.visitInstructions, locale)}
                    </p>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={resetWizard}
                className="mt-7 rounded-full border border-gold-300/45 bg-gold-400/15 px-6 py-2.5 text-sm font-semibold text-gold-100 hover:bg-gold-400/25"
              >
                {t.hero.ctaBook}
              </button>
            </div>
          ) : (
            <>
              {/* Step Indicator */}
              <div className="mb-8 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {stepLabels.map((lbl, idx) => {
                  const sNum = (idx + 1) as 1 | 2 | 3 | 4;
                  const active = step === sNum;
                  const done = step > sNum;
                  return (
                    <button
                      key={lbl}
                      type="button"
                      onClick={() => (sNum <= step ? setStep(sNum) : undefined)}
                      className={`rounded-xl border px-3 py-2 text-center text-xs font-semibold transition ${
                        active
                          ? "border-gold-200 bg-gold-400/20 text-gold-100 shadow-[0_0_16px_rgba(236,208,120,0.25)]"
                          : done
                          ? "border-emerald-400/35 bg-emerald-500/10 text-emerald-200"
                          : "border-gold-300/15 bg-cosmos-950/50 text-ivory/50"
                      }`}
                    >
                      {lbl}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                {step === 1 && (
                  <motion.div
                    key="s1"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    className="grid gap-4 sm:grid-cols-2"
                  >
                    {(["online", "offline"] as ConsultationMode[]).map((m) => {
                      const selected = mode === m;
                      const Icon = m === "online" ? Video : MapPin;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setMode(m)}
                          className={`flex flex-col items-start rounded-2xl border p-6 text-left transition ${
                            selected
                              ? "border-gold-200 bg-gold-400/15 shadow-[0_0_24px_rgba(236,208,120,0.22)]"
                              : "border-gold-300/20 bg-cosmos-950/60 hover:border-gold-300/45"
                          }`}
                        >
                          <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-gold-300/40 bg-gold-400/15 text-gold-200">
                            <Icon className="h-6 w-6" />
                          </span>
                          <h3 className="font-display mt-4 text-xl font-bold text-gold-100">
                            {m === "online" ? t.appointment.onlineTitle : t.appointment.offlineTitle}
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-ivory/75">
                            {m === "online" ? t.appointment.onlineDesc : t.appointment.offlineDesc}
                          </p>
                          <p className="mt-3 text-[11px] text-gold-200/80">
                            {m === "online"
                              ? loc(settings.contact.onlinePlatformNote, locale)
                              : loc(settings.contact.address, locale)}
                          </p>
                        </button>
                      );
                    })}
                  </motion.div>
                )}

                {step === 2 && (
                  <motion.div
                    key="s2"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    className="grid gap-3 sm:grid-cols-2"
                  >
                    {services.map((srv) => {
                      const selected = serviceId === srv.id;
                      const fee = mode === "online" ? srv.onlineFee : srv.offlineFee;
                      return (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => setServiceId(srv.id)}
                          className={`rounded-2xl border p-4 text-left transition ${
                            selected
                              ? "border-gold-200 bg-gold-400/15"
                              : "border-gold-300/20 bg-cosmos-950/60 hover:border-gold-300/45"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-display text-sm font-bold text-gold-100">
                              {loc(srv.name, locale)}
                            </h4>
                            <span className="shrink-0 font-display text-base font-bold text-gold-foil">
                              {formatINR(fee)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-ivory/70">
                            {loc(srv.description, locale)}
                          </p>
                          <p className="mt-2 text-[11px] text-gold-200/70">
                            {srv.durationMinutes} {t.about.mins}
                          </p>
                        </button>
                      );
                    })}
                  </motion.div>
                )}

                {step === 3 && (
                  <motion.div
                    key="s3"
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    className="space-y-6"
                  >
                    <div>
                      <label className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold-200">
                        <Calendar className="h-4 w-4 text-gold-300" />
                        {t.appointment.selectDate}
                      </label>
                      <div className="flex gap-2 overflow-x-auto pb-2">
                        {dateChoices.map((dStr) => {
                          const d = new Date(`${dStr}T00:00:00`);
                          const weekday = d.toLocaleDateString(
                            locale === "en" ? "en-IN" : locale === "hi" ? "hi-IN" : "mr-IN",
                            { weekday: "short" }
                          );
                          const dayNum = d.getDate();
                          const active = date === dStr;
                          return (
                            <button
                              key={dStr}
                              type="button"
                              onClick={() => setDate(dStr)}
                              className={`flex min-w-[68px] shrink-0 flex-col items-center rounded-xl border px-3 py-2.5 text-xs transition ${
                                active
                                  ? "border-gold-200 bg-gold-400/20 text-gold-100"
                                  : "border-gold-300/20 bg-cosmos-950/60 text-ivory/75 hover:border-gold-300/50"
                              }`}
                            >
                              <span className="text-[10px] opacity-75">{weekday}</span>
                              <span className="mt-0.5 font-display text-lg font-bold">{dayNum}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold-200">
                        <Clock className="h-4 w-4 text-gold-300" />
                        {t.appointment.selectSlot}
                      </label>
                      {loadingSlots ? (
                        <div className="flex items-center gap-2 py-6 text-xs text-ivory/70">
                          <Loader2 className="h-4 w-4 animate-spin text-gold-300" />
                          {t.common.loading}
                        </div>
                      ) : dayBlocked || dayClosed || slots.length === 0 ? (
                        <div className="flex items-center gap-2 rounded-xl border border-amber-400/35 bg-amber-500/10 p-4 text-xs text-amber-200">
                          <AlertCircle className="h-4 w-4 shrink-0" />
                          <span>
                            {dayBlocked
                              ? t.appointment.blockedDay
                              : dayClosed
                              ? t.appointment.closedDay
                              : t.appointment.noSlots}
                          </span>
                        </div>
                      ) : (
                        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-5">
                          {slots.map((s) => {
                            const selected = slot === s.slot;
                            return (
                              <button
                                key={s.slot}
                                type="button"
                                disabled={!s.available}
                                onClick={() => setSlot(s.slot)}
                                className={`rounded-xl border px-3 py-2.5 text-center text-xs font-semibold transition ${
                                  !s.available
                                    ? "cursor-not-allowed border-rose-400/20 bg-rose-500/5 text-ivory/35 line-through"
                                    : selected
                                    ? "border-gold-200 bg-gradient-to-r from-gold-300 to-gold-400 text-cosmos-950 shadow-[0_0_16px_rgba(236,208,120,0.4)]"
                                    : "border-gold-300/25 bg-cosmos-950/60 text-ivory/85 hover:border-gold-200/70"
                                }`}
                              >
                                {formatSlotLabel(s.slot)}
                                {!s.available && (
                                  <span className="block text-[9px] no-underline text-rose-300/80">
                                    {t.appointment.slotBooked}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}

                {step === 4 && (
                  <motion.form
                    key="s4"
                    id="appointment-form"
                    onSubmit={handleBook}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    className="space-y-4"
                  >
                    {/* Summary Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-gold-300/25 bg-cosmos-950/75 px-4 py-3 text-xs">
                      <span className="text-ivory/80">
                        <strong className="text-gold-200">
                          {activeService ? loc(activeService.name, locale) : ""}
                        </strong>{" "}
                        • {mode.toUpperCase()} • {formatDateShort(date, locale)} •{" "}
                        {slot ? formatSlotLabel(slot) : ""}
                      </span>
                      <span className="font-display text-lg font-bold text-gold-foil">
                        {isFreeBooking ? t.appointment.freeLabel : formatINR(currentFee)}
                      </span>
                    </div>

                    {activeService?.existingCustomerFree && (
                      <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3">
                        <p className="mb-2 text-[11px] font-semibold text-emerald-200">
                          {t.appointment.customerTypeLabel}
                        </p>
                        <div className="flex flex-wrap gap-3 text-xs">
                          <label className="flex cursor-pointer items-center gap-2 text-ivory/90">
                            <input
                              type="radio"
                              checked={!isExistingCustomer}
                              onChange={() => setIsExistingCustomer(false)}
                            />
                            {t.appointment.newCustomerLabel} ({formatINR(baseFee)})
                          </label>
                          <label className="flex cursor-pointer items-center gap-2 text-emerald-200">
                            <input
                              type="radio"
                              checked={isExistingCustomer}
                              onChange={() => setIsExistingCustomer(true)}
                            />
                            {t.appointment.existingCustomerLabel} ({t.appointment.freeLabel})
                          </label>
                        </div>
                      </div>
                    )}

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs text-ivory/80">
                          {t.appointment.fullName} *
                        </label>
                        <input
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3.5 py-2.5 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-ivory/80">
                          {t.appointment.phone} *
                        </label>
                        <input
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3.5 py-2.5 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs text-ivory/80">
                          {t.appointment.emailOptional}
                        </label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3.5 py-2.5 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-ivory/80">
                          {t.appointment.preferredLang}
                        </label>
                        <select
                          value={preferredLanguage}
                          onChange={(e) => setPreferredLanguage(e.target.value as Locale)}
                          className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950 px-3.5 py-2.5 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                        >
                          {(["mr", "hi", "en"] as Locale[]).map((l) => (
                            <option key={l} value={l}>
                              {LOCALE_LABELS[l]}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs text-ivory/80">
                        {t.appointment.birthDetailsOptional}
                      </label>
                      <input
                        placeholder={t.appointment.birthDetailsPlaceholder}
                        value={birthDetails}
                        onChange={(e) => setBirthDetails(e.target.value)}
                        className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3.5 py-2.5 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs text-ivory/80">
                        {t.appointment.purposeLabel}
                      </label>
                      <textarea
                        rows={2}
                        placeholder={t.appointment.purposePlaceholder}
                        value={purpose}
                        onChange={(e) => setPurpose(e.target.value)}
                        className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3.5 py-2 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                      />
                    </div>

                    {!isFreeBooking && (
                      <div className="space-y-2 rounded-xl border border-gold-300/20 bg-cosmos-950/60 p-3 text-xs">
                        <label className="flex cursor-pointer items-center gap-2 text-ivory/90">
                          <input
                            type="radio"
                            checked={paymentMethod === "razorpay_mock"}
                            onChange={() => setPaymentMethod("razorpay_mock")}
                          />
                          {t.payment.methodCard}
                        </label>
                        <label className="flex cursor-pointer items-center gap-2 text-ivory/90">
                          <input
                            type="radio"
                            checked={paymentMethod === "upi_manual"}
                            onChange={() => setPaymentMethod("upi_manual")}
                          />
                          {t.payment.methodUpiManual}
                        </label>
                        {paymentMethod === "upi_manual" && (
                          <div className="space-y-2 border-t border-gold-300/15 pt-2">
                            <p className="text-[11px] text-gold-200/80">
                              {t.payment.upiInstruction}
                            </p>
                            <input
                              placeholder={t.payment.upiRefPlaceholder}
                              value={upiRef}
                              onChange={(e) => setUpiRef(e.target.value)}
                              className="w-full rounded-lg border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
                            />
                          </div>
                        )}
                      </div>
                    )}

                    {error && (
                      <p className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 py-3.5 text-sm font-bold text-cosmos-950 shadow-[0_0_24px_rgba(217,178,76,0.35)] hover:brightness-110 disabled:opacity-60"
                    >
                      {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                      {isFreeBooking
                        ? t.appointment.confirmFreeBooking
                        : `${t.appointment.payAndConfirm} (${formatINR(currentFee)})`}
                    </button>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Step Footer Controls */}
              <div className="mt-7 flex items-center justify-between border-t border-gold-300/15 pt-5">
                <button
                  type="button"
                  disabled={step === 1}
                  onClick={() => setStep((s) => Math.max(1, s - 1) as 1 | 2 | 3 | 4)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-gold-300/30 px-4 py-2 text-xs font-semibold text-ivory/80 transition hover:border-gold-200 disabled:opacity-35"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {t.appointment.prevStep}
                </button>
                {step < 4 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (step === 3 && !slot) {
                        setError(t.validation.selectSlot);
                        return;
                      }
                      setError("");
                      setStep((s) => Math.min(4, s + 1) as 1 | 2 | 3 | 4);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-gold-300 to-gold-400 px-5 py-2 text-xs font-bold text-cosmos-950 transition hover:brightness-110"
                  >
                    {t.appointment.nextStep}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              {error && step === 3 && (
                <p className="mt-3 text-right text-xs text-rose-300">{error}</p>
              )}
            </>
          )}
        </div>
      </div>

      <PaymentModal
        session={paymentSession}
        onClose={() => setPaymentSession(null)}
        onCompleted={(status) => {
          if (paymentSession && status === "Paid") {
            setConfirmed({
              reference: paymentSession.entityRef,
              date,
              slot,
              mode,
              status,
            });
            setPaymentSession(null);
            fetchSlots(date);
            onDataChange();
          }
        }}
      />
    </section>
  );
}

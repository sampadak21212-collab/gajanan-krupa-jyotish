"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Gem,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
} from "lucide-react";
import type { GemstoneProduct, Locale, PaymentStatus, SiteSettings } from "@/lib/types";
import { useLanguage } from "../LanguageProvider";
import { PaymentModal, type PendingPaymentSession } from "../PaymentModal";
import { formatINR, loc } from "@/lib/utils";

interface GemstonesSectionProps {
  gemstones: GemstoneProduct[];
  settings: SiteSettings;
  onDataChange: () => void;
}

export function GemstonesSection({
  gemstones,
  settings,
  onDataChange,
}: GemstonesSectionProps) {
  const { locale, t } = useLanguage();
  // Selected variant per gemstone card
  const [selectedVariantByGem, setSelectedVariantByGem] = useState<Record<string, string>>({});
  const [orderGem, setOrderGem] = useState<GemstoneProduct | null>(null);
  const [quantity, setQuantity] = useState(1);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<
    "razorpay_mock" | "upi_manual" | "order_request"
  >("razorpay_mock");
  const [upiRef, setUpiRef] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [paymentSession, setPaymentSession] = useState<PendingPaymentSession | null>(null);
  const [successInfo, setSuccessInfo] = useState<{
    reference: string;
    total: number;
    status: PaymentStatus;
  } | null>(null);

  const getActiveVariant = (g: GemstoneProduct) => {
    const id = selectedVariantByGem[g.id];
    return g.variants.find((v) => v.id === id) || g.variants[0];
  };

  const openOrderModal = (g: GemstoneProduct) => {
    setOrderGem(g);
    setQuantity(1);
    setError("");
    setSuccessInfo(null);
  };

  const activeOrderVariant = orderGem ? getActiveVariant(orderGem) : undefined;
  const orderSubtotal = activeOrderVariant ? activeOrderVariant.price * quantity : 0;
  const orderShipping =
    orderSubtotal >= settings.freeShippingAbove ? 0 : settings.shippingCharge;
  const orderTotal = orderSubtotal + orderShipping;

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderGem || !activeOrderVariant) return;
    setError("");

    if (customerName.trim().length < 2) return setError(t.validation.required);
    if (phone.replace(/\D/g, "").length < 10) return setError(t.validation.invalidPhone);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return setError(t.validation.invalidEmail);
    if (address.trim().length < 6 || city.trim().length < 2)
      return setError(t.validation.minLength);
    if (!/^\d{6}$/.test(pincode.trim())) return setError(t.validation.invalidPincode);
    if (paymentMethod === "upi_manual" && upiRef.trim().length < 6)
      return setError(t.validation.upiRefRequired);

    setSubmitting(true);
    try {
      const res = await fetch("/api/gemstones/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: orderGem.id,
          variantId: activeOrderVariant.id,
          quantity,
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: address.trim(),
          city: city.trim(),
          pincode: pincode.trim(),
          notes: notes.trim(),
          preferredLanguage: locale as Locale,
          paymentMethod,
          upiRef: upiRef.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t.validation.genericError);
        return;
      }

      if (paymentMethod === "razorpay_mock") {
        setPaymentSession({
          paymentId: data.payment.id,
          internalRef: data.payment.internalRef,
          webhookToken: data.payment.webhookToken,
          amount: data.payment.amount,
          entityRef: data.order.reference,
          title: `${loc(orderGem.name, locale)} (${activeOrderVariant.weight} ${activeOrderVariant.unit})`,
          method: "razorpay_mock",
          initialStatus: "Pending",
        });
      } else {
        setSuccessInfo({
          reference: data.order.reference,
          total: data.order.total,
          status: data.payment.status,
        });
        setCustomerName("");
        setPhone("");
        setEmail("");
        setAddress("");
        setCity("");
        setPincode("");
        setNotes("");
        setUpiRef("");
        onDataChange();
      }
    } catch {
      setError(t.validation.genericError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="gemstones" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
            {t.gemstones.eyebrow}
          </p>
          <h2 className="font-display mt-2 text-3xl font-bold text-gold-foil sm:text-4xl">
            {t.gemstones.title}
          </h2>
          <p className="mt-3 text-sm text-ivory/75">{t.gemstones.subtitle}</p>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-gold-300/25 bg-gold-400/10 px-4 py-1 text-[11px] text-gold-200">
            <Truck className="h-3.5 w-3.5" />
            {t.gemstones.freeShippingHint} {formatINR(settings.freeShippingAbove)}
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gemstones.map((gem, idx) => {
            const active = getActiveVariant(gem);
            const stockTone =
              gem.stockStatus === "in_stock"
                ? "text-emerald-300 border-emerald-400/35 bg-emerald-500/10"
                : gem.stockStatus === "low_stock"
                ? "text-amber-300 border-amber-400/35 bg-amber-500/10"
                : "text-rose-300 border-rose-400/35 bg-rose-500/10";
            const stockText =
              gem.stockStatus === "in_stock"
                ? t.gemstones.inStock
                : gem.stockStatus === "low_stock"
                ? t.gemstones.lowStock
                : t.gemstones.outOfStock;

            return (
              <motion.article
                key={gem.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ delay: idx * 0.05, duration: 0.5 }}
                className="glass-card glass-card-hover flex flex-col overflow-hidden rounded-3xl"
              >
                <div className="relative aspect-square overflow-hidden bg-cosmos-950">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={gem.images[0] || "/images/gem-ruby.jpg"}
                    alt={loc(gem.name, locale)}
                    className="h-full w-full object-cover transition duration-700 hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-cosmos-950 to-transparent" />
                  <span
                    className={`absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur ${stockTone}`}
                  >
                    {stockText}
                  </span>
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-gold-300/35 bg-cosmos-950/75 px-2.5 py-0.5 text-[10px] font-medium text-gold-200 backdrop-blur">
                    <Sparkles className="h-2.5 w-2.5" />
                    {loc(gem.planet, locale)}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <h3 className="font-display text-lg font-bold text-gold-100">
                      {loc(gem.name, locale)}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-ivory/72">
                      {loc(gem.description, locale)}
                    </p>

                    <div className="mt-3 space-y-1 text-[11px] text-ivory/65">
                      <div>
                        <span className="text-gold-200/80">{t.gemstones.origin}:</span>{" "}
                        {loc(gem.origin, locale)}
                      </div>
                      <div>
                        <span className="text-gold-200/80">{t.gemstones.quality}:</span>{" "}
                        {loc(gem.quality, locale)}
                      </div>
                      <div className="flex items-center gap-1.5 text-emerald-200/85">
                        <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                        <span>{loc(gem.certification, locale)}</span>
                      </div>
                    </div>

                    {/* Weight Variant Selector */}
                    <div className="mt-4">
                      <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-200/80">
                        {t.gemstones.selectWeight}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {gem.variants.map((v) => {
                          const isSelected = active?.id === v.id;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              onClick={() =>
                                setSelectedVariantByGem((prev) => ({
                                  ...prev,
                                  [gem.id]: v.id,
                                }))
                              }
                              className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                                isSelected
                                  ? "border-gold-200 bg-gold-400/25 text-gold-100 shadow-[0_0_12px_rgba(236,208,120,0.3)]"
                                  : "border-gold-300/20 bg-cosmos-950/60 text-ivory/75 hover:border-gold-300/50"
                              }`}
                            >
                              {v.weight} {v.unit}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-gold-300/15 pt-4">
                    <div className="flex items-baseline justify-between">
                      <span className="text-[11px] text-ivory/60">
                        {active ? `${active.weight} ${active.unit}` : ""}
                      </span>
                      <span className="font-display text-2xl font-bold text-gold-foil">
                        {active ? formatINR(active.price) : "—"}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={gem.stockStatus === "out_of_stock" || !active}
                      onClick={() => openOrderModal(gem)}
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 py-2.5 text-xs font-bold text-cosmos-950 transition hover:brightness-110 disabled:opacity-45"
                    >
                      <Gem className="h-3.5 w-3.5" />
                      {gem.stockStatus === "out_of_stock"
                        ? t.gemstones.outOfStock
                        : t.gemstones.buyNow}
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>

        <p className="mt-6 text-center text-[11px] text-ivory/50">
          {t.gemstones.verifiableNote}
        </p>
      </div>

      {/* Gemstone Order Modal */}
      <AnimatePresence>
        {orderGem && activeOrderVariant && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="glass-card relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6"
            >
              <button
                type="button"
                onClick={() => setOrderGem(null)}
                aria-label={t.common.close}
                className="absolute right-4 top-4 rounded-full border border-gold-300/25 p-1.5 text-ivory/75 hover:text-gold-200"
              >
                <X className="h-4 w-4" />
              </button>

              {successInfo ? (
                <div className="py-6 text-center">
                  <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />
                  <h3 className="font-display mt-4 text-2xl font-bold text-gold-100">
                    {t.gemstones.orderSuccessTitle}
                  </h3>
                  <p className="mt-2 text-sm text-ivory/75">{t.gemstones.orderSuccessMsg}</p>
                  <div className="mt-5 space-y-2 rounded-xl border border-gold-300/25 bg-cosmos-950/75 p-4 text-xs">
                    <div className="flex justify-between">
                      <span className="text-ivory/60">{t.courses.refLabel}</span>
                      <span className="font-mono font-semibold text-gold-200">
                        {successInfo.reference}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ivory/60">{t.gemstones.totalPayable}</span>
                      <span className="font-semibold text-gold-100">
                        {formatINR(successInfo.total)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ivory/60">Status</span>
                      <span className="font-semibold text-emerald-300">
                        {t.payment.statuses[successInfo.status]}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setOrderGem(null)}
                    className="mt-6 rounded-full bg-gold-400 px-6 py-2.5 text-sm font-bold text-cosmos-950"
                  >
                    {t.common.close}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleOrderSubmit} className="space-y-4">
                  <div>
                    <h3 className="font-display text-xl font-bold text-gold-foil">
                      {t.gemstones.orderModalTitle}
                    </h3>
                    <p className="mt-1 text-xs text-ivory/75">{loc(orderGem.name, locale)}</p>
                  </div>

                  {/* Live Variant & Quantity Price Box */}
                  <div className="rounded-2xl border border-gold-300/25 bg-cosmos-950/75 p-4">
                    <div className="flex flex-wrap gap-1.5">
                      {orderGem.variants.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() =>
                            setSelectedVariantByGem((prev) => ({ ...prev, [orderGem.id]: v.id }))
                          }
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                            activeOrderVariant.id === v.id
                              ? "border-gold-200 bg-gold-400/25 text-gold-100"
                              : "border-gold-300/20 text-ivory/70"
                          }`}
                        >
                          {v.weight} {v.unit} — {formatINR(v.price)}
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="text-ivory/75">{t.gemstones.quantity}</span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                          className="rounded-lg border border-gold-300/30 p-1 text-gold-200"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center font-semibold text-ivory">{quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setQuantity((q) => Math.min(activeOrderVariant.stockQty, q + 1))
                          }
                          className="rounded-lg border border-gold-300/30 p-1 text-gold-200"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-3 space-y-1 border-t border-gold-300/15 pt-2.5 text-xs">
                      <div className="flex justify-between text-ivory/70">
                        <span>{t.gemstones.subtotal}</span>
                        <span>{formatINR(orderSubtotal)}</span>
                      </div>
                      <div className="flex justify-between text-ivory/70">
                        <span>{t.gemstones.shipping}</span>
                        <span className={orderShipping === 0 ? "text-emerald-300" : ""}>
                          {orderShipping === 0
                            ? t.gemstones.freeShipping
                            : formatINR(orderShipping)}
                        </span>
                      </div>
                      <div className="flex justify-between pt-1 text-sm font-bold text-gold-200">
                        <span>{t.gemstones.totalPayable}</span>
                        <span>{formatINR(orderTotal)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-ivory/80">
                        {t.gemstones.customerName} *
                      </label>
                      <input
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3 py-2 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-ivory/80">
                        {t.gemstones.phone} *
                      </label>
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3 py-2 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-ivory/80">
                      {t.gemstones.deliveryAddress} *
                    </label>
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3 py-2 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs text-ivory/80">
                        {t.gemstones.city} *
                      </label>
                      <input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3 py-2 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-ivory/80">
                        {t.gemstones.pincode} *
                      </label>
                      <input
                        value={pincode}
                        maxLength={6}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                        className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3 py-2 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-ivory/80">
                        {t.gemstones.emailOptional}
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3 py-2 text-sm text-ivory focus:border-gold-300 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-ivory/80">
                      {t.gemstones.notesOptional}
                    </label>
                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-xl border border-gold-300/25 bg-cosmos-950/75 px-3 py-2 text-xs text-ivory focus:border-gold-300 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2 rounded-xl border border-gold-300/20 bg-cosmos-950/60 p-3 text-xs">
                    <label className="flex cursor-pointer items-center gap-2 text-ivory/90">
                      <input
                        type="radio"
                        checked={paymentMethod === "razorpay_mock"}
                        onChange={() => setPaymentMethod("razorpay_mock")}
                      />
                      {t.gemstones.orderMethodOnline}
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 text-ivory/90">
                      <input
                        type="radio"
                        checked={paymentMethod === "upi_manual"}
                        onChange={() => setPaymentMethod("upi_manual")}
                      />
                      {t.gemstones.orderMethodUpi}
                    </label>
                    <label className="flex cursor-pointer items-center gap-2 text-ivory/90">
                      <input
                        type="radio"
                        checked={paymentMethod === "order_request"}
                        onChange={() => setPaymentMethod("order_request")}
                      />
                      {t.gemstones.orderMethodRequest}
                    </label>
                    {paymentMethod === "upi_manual" && (
                      <div className="space-y-2 border-t border-gold-300/15 pt-2">
                        <p className="text-[11px] text-gold-200/80">{t.payment.upiInstruction}</p>
                        <input
                          placeholder={t.payment.upiRefPlaceholder}
                          value={upiRef}
                          onChange={(e) => setUpiRef(e.target.value)}
                          className="w-full rounded-lg border border-gold-300/25 bg-cosmos-900 px-3 py-2 text-xs text-ivory"
                        />
                      </div>
                    )}
                  </div>

                  {error && (
                    <p className="rounded-lg border border-rose-400/35 bg-rose-500/15 px-3 py-2 text-xs text-rose-200">
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 py-3 text-sm font-bold text-cosmos-950 hover:brightness-110 disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {t.gemstones.submitOrder} ({formatINR(orderTotal)})
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <PaymentModal
        session={paymentSession}
        onClose={() => setPaymentSession(null)}
        onCompleted={(status) => {
          if (paymentSession && status === "Paid") {
            setSuccessInfo({
              reference: paymentSession.entityRef,
              total: paymentSession.amount,
              status,
            });
            setPaymentSession(null);
            setCustomerName("");
            setPhone("");
            setEmail("");
            setAddress("");
            setCity("");
            setPincode("");
            setNotes("");
            onDataChange();
          }
        }}
      />
    </section>
  );
}

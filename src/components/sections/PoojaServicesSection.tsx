"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Flame,
  ArrowUpDown,
  X,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Sparkles,
  Calendar,
  MapPin,
  AlertCircle,
} from "lucide-react";
import type { PoojaService, SiteSettings } from "@/lib/types";
import {
  formatPoojaPrice,
  sortPoojaServices,
  type PoojaSortOption,
} from "@/lib/pooja";
import { useLanguage } from "../LanguageProvider";

interface PoojaServicesSectionProps {
  initialServices?: PoojaService[];
  settings?: SiteSettings;
  isDedicatedPage?: boolean;
}

export function PoojaServicesSection({
  initialServices = [],
  settings,
  isDedicatedPage = false,
}: PoojaServicesSectionProps) {
  const { locale } = useLanguage();
  const [services, setServices] = useState<PoojaService[]>(() =>
    sortPoojaServices(
      initialServices.filter((s) => s.isActive),
      "price_asc"
    )
  );
  const [sortBy, setSortBy] = useState<PoojaSortOption>("price_asc");
  const [category, setCategory] = useState<string>("ALL");
  const [loading, setLoading] = useState<boolean>(initialServices.length === 0);
  const [loadError, setLoadError] = useState<string>("");

  // Booking Modal State
  const [bookingService, setBookingService] = useState<PoojaService | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [location, setLocation] = useState("");
  const [requirements, setRequirements] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successData, setSuccessData] = useState<{
    reference: string;
    poojaName: string;
    priceLabel: string;
    whatsappUrl: string | null;
  } | null>(null);

  const fetchPoojas = async (nextSort: PoojaSortOption) => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await fetch(`/api/pooja-services?sort=${nextSort}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error("Failed to load services");
      const json = await res.json();
      setServices(json.services || []);
    } catch {
      setLoadError("Unable to load Pooja Services right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPoojas(sortBy);
  }, [sortBy]);

  const categories = useMemo(() => {
    const unique = new Set(services.map((s) => s.category).filter(Boolean));
    return ["ALL", ...Array.from(unique)];
  }, [services]);

  const displayedServices = useMemo(() => {
    const filtered =
      category === "ALL"
        ? services
        : services.filter((s) => s.category === category);
    return sortPoojaServices(filtered, sortBy);
  }, [services, category, sortBy]);

  const openBooking = (service: PoojaService) => {
    setBookingService(service);
    setFormError("");
    setSuccessData(null);
    if (!preferredDate) {
      const d = new Date();
      d.setDate(d.getDate() + 3);
      setPreferredDate(d.toISOString().split("T")[0]);
    }
  };

  const closeBooking = () => {
    setBookingService(null);
    setFormError("");
  };

  const submitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingService) return;
    setFormError("");

    if (customerName.trim().length < 2) {
      return setFormError("Please enter your full name.");
    }
    if (phone.replace(/\D/g, "").length < 10) {
      return setFormError("Please enter a valid 10-digit mobile number.");
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setFormError("Please enter a valid email address.");
    }
    if (!preferredDate) {
      return setFormError("Please select a preferred date.");
    }
    if (location.trim().length < 2) {
      return setFormError("Please enter the city / location for the Pooja.");
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/pooja-bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          poojaId: bookingService.id,
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          preferredDate,
          location: location.trim(),
          requirements: requirements.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFormError(json.error || "Could not submit your booking enquiry.");
        return;
      }

      setSuccessData({
        reference: json.booking.reference,
        poojaName: json.booking.poojaName,
        priceLabel: json.booking.poojaPriceLabel,
        whatsappUrl: json.whatsappUrl || null,
      });
      setCustomerName("");
      setPhone("");
      setEmail("");
      setLocation("");
      setRequirements("");
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const labels = {
    eyebrow:
      locale === "mr"
        ? "वैदिक विधी आणि शांती पूजा"
        : locale === "hi"
        ? "वैदिक विधि एवं शांति पूजा"
        : "Authentic Vedic Rituals & Sanskars",
    intro:
      locale === "mr"
        ? "अनुभवी वैदिक शास्त्रोक्त पद्धतीने संपूर्ण पूजा, शांती विधी, वास्तुशांती आणि शुभ संस्कार. सर्व पूजा कमी ते जास्त दक्षिणानुसार स्वयंचलितपणे क्रमबद्ध केल्या आहेत."
        : locale === "hi"
        ? "शास्त्रोक्त वैदिक विधि से संपूर्ण पूजा, शांति अनुष्ठान, वास्तु शांति एवं शुभ संस्कार। सभी सेवाएँ कम से अधिक दक्षिणा के अनुसार स्वतः व्यवस्थित हैं।"
        : "Perform sacred Vedic poojas, ancestral shraddha rites, dosha shanti rituals, and family sanskars with complete traditional vidhi. Services are dynamically sorted by Dakshina from lowest to highest.",
    sortLabel:
      locale === "mr" ? "क्रमवारी" : locale === "hi" ? "क्रमबद्ध करें" : "Sort by",
    bookNow:
      locale === "mr" ? "बुक करा" : locale === "hi" ? "बुक करें" : "Book Now",
    all: locale === "mr" ? "सर्व" : locale === "hi" ? "सभी" : "All",
    empty:
      locale === "mr"
        ? "सध्या कोणतीही सक्रिय पूजा सेवा उपलब्ध नाही."
        : locale === "hi"
        ? "वर्तमान में कोई सक्रिय पूजा सेवा उपलब्ध नहीं है।"
        : "No active Pooja services are currently listed. Please check back shortly.",
  };

  return (
    <section
      id="pooja-services"
      className={`relative overflow-hidden ${
        isDedicatedPage ? "min-h-screen pb-24 pt-12 sm:pt-16" : "py-20 sm:py-24"
      }`}
      style={{
        background:
          "linear-gradient(180deg, #FBF6EA 0%, #F4E9D2 50%, #FBF6EA 100%)",
        color: "#3A1419",
      }}
    >
      {/* Subtle Antique Gold Ornamental Borders */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-[#B88928] to-transparent opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-[#B88928] to-transparent opacity-70"
      />
      {/* Faint watermark mandala */}
      <svg
        aria-hidden="true"
        viewBox="0 0 600 600"
        className="pointer-events-none absolute -right-40 top-10 h-[500px] w-[500px] opacity-[0.055]"
        fill="none"
      >
        <circle cx="300" cy="300" r="260" stroke="#7A1828" strokeWidth="1.5" />
        <circle cx="300" cy="300" r="210" stroke="#B88928" strokeWidth="1.2" strokeDasharray="8 10" />
        <circle cx="300" cy="300" r="145" stroke="#7A1828" strokeWidth="1" />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Hero Header */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#B88928]/45 bg-[#FFFBF2] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#7A1828] shadow-sm">
            <Flame className="h-3.5 w-3.5 text-[#B88928]" />
            {labels.eyebrow}
          </div>

          {isDedicatedPage ? (
            <h1 className="font-display mt-4 text-3xl font-bold tracking-tight text-[#5E1220] sm:text-5xl">
              Our Sacred Pooja Services
            </h1>
          ) : (
            <h2 className="font-display mt-4 text-3xl font-bold tracking-tight text-[#5E1220] sm:text-4xl lg:text-5xl">
              Our Sacred Pooja Services
            </h2>
          )}

          <div className="mx-auto mt-4 flex max-w-xs items-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#B88928]" />
            <Sparkles className="h-4 w-4 text-[#B88928]" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#B88928]" />
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#5A2F34] sm:text-base">
            {labels.intro}
          </p>

          {/* Vedic Lagna Tier Legend */}
          <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-[#B88928]/35 bg-[#FFFBF2]/90 px-4 py-2 text-xs text-[#5E1220] shadow-sm">
            <span className="font-semibold">Vedic Lagna Offerings:</span>
            <span className="rounded-full bg-[#7A1828]/10 px-2.5 py-0.5 font-semibold text-[#681322]">
              Standard: ₹15,000
            </span>
            <span className="rounded-full bg-[#B88928]/20 px-2.5 py-0.5 font-semibold text-[#6E4D12]">
              Complete Package: ₹25,000
            </span>
          </div>
        </div>

        {/* Filter Chips & Dynamic Sort Dropdown */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-y border-[#B88928]/25 py-4 lg:flex-row">
          <div className="flex flex-wrap justify-center gap-2 lg:justify-start">
            {categories.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "border-[#681322] bg-[#681322] text-[#FDF6E7] shadow-sm"
                      : "border-[#B88928]/35 bg-[#FFFDF8] text-[#5E1220] hover:border-[#7A1828] hover:bg-[#F5EBD4]"
                  }`}
                >
                  {cat === "ALL" ? labels.all : cat}
                </button>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <label
              htmlFor="pooja-sort-select"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E1220]"
            >
              <ArrowUpDown className="h-3.5 w-3.5 text-[#B88928]" />
              {labels.sortLabel}:
            </label>
            <select
              id="pooja-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as PoojaSortOption)}
              className="rounded-full border border-[#B88928]/55 bg-[#FFFDF8] px-4 py-2 text-xs font-semibold text-[#5E1220] shadow-sm focus:border-[#681322] focus:outline-none"
            >
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
              <option value="name_desc">Name: Z to A</option>
            </select>
          </div>
        </div>

        {/* Loading / Error / Empty / Grid */}
        {loadError && (
          <div className="mt-8 flex items-center justify-center gap-2 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-800">
            <AlertCircle className="h-4 w-4" />
            <span>{loadError}</span>
          </div>
        )}

        {loading && services.length === 0 ? (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-96 animate-pulse rounded-3xl border border-[#B88928]/25 bg-[#EFE2C6]/60"
              />
            ))}
          </div>
        ) : displayedServices.length === 0 ? (
          <div className="mt-14 rounded-3xl border border-[#B88928]/35 bg-[#FFFBF2] px-6 py-16 text-center shadow-sm">
            <Flame className="mx-auto h-10 w-10 text-[#B88928]" />
            <p className="font-display mt-3 text-xl font-bold text-[#5E1220]">
              {labels.empty}
            </p>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayedServices.map((service, idx) => {
              const isVedicStandard = service.slug === "vedic-lagna";
              const isVedicComplete =
                service.slug === "vedic-lagna-complete-package" ||
                service.name.toLowerCase().includes("complete package");

              return (
                <motion.article
                  key={service.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  transition={{ delay: Math.min(idx * 0.03, 0.25), duration: 0.4 }}
                  whileHover={{ y: -5 }}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#C9A04A]/45 bg-[#FFFDF8] shadow-[0_14px_40px_-18px_rgba(94,18,32,0.28)] transition-shadow hover:border-[#8C1D30]/60 hover:shadow-[0_22px_50px_-16px_rgba(94,18,32,0.36)]"
                >
                  {/* Service Image */}
                  <div className="relative aspect-[16/10] overflow-hidden bg-[#4B0E18]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={service.image || "/images/pooja-katha.svg"}
                      alt={service.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#360912]/70 via-transparent to-transparent" />
                    <span className="absolute left-3 top-3 rounded-full border border-[#F3D58D]/65 bg-[#4D0F1B]/88 px-3 py-0.5 text-[10px] font-semibold tracking-wide text-[#FDF1D2] backdrop-blur">
                      {service.category}
                    </span>
                    {service.priceType === "range" && (
                      <span className="absolute right-3 top-3 rounded-full border border-[#F3D58D]/75 bg-[#B88928] px-2.5 py-0.5 text-[10px] font-bold text-[#2B080F]">
                        Range
                      </span>
                    )}
                    {isVedicStandard && (
                      <span className="absolute bottom-3 left-3 rounded-full border border-[#F3D58D]/75 bg-[#FFF8E6]/95 px-2.5 py-0.5 text-[10px] font-bold text-[#681322]">
                        Standard Offering
                      </span>
                    )}
                    {isVedicComplete && (
                      <span className="absolute bottom-3 left-3 rounded-full border border-[#F3D58D]/85 bg-[#C5942A] px-2.5 py-0.5 text-[10px] font-bold text-[#28060C]">
                        Complete Package
                      </span>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <h3 className="font-display text-lg font-bold leading-snug text-[#5E1220] group-hover:text-[#7E1729]">
                        {service.name}
                      </h3>
                      <p className="mt-2 text-xs leading-relaxed text-[#5C3A3E]">
                        {service.description}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-[#D8BE82]/55 pt-4">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8E6A22]">
                          {service.priceType === "range" ? "Dakshina Range" : "Dakshina"}
                        </span>
                        <span className="font-display text-2xl font-bold text-[#681322]">
                          {formatPoojaPrice(service)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openBooking(service)}
                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#B88928]/70 bg-gradient-to-r from-[#6E1425] via-[#81192C] to-[#5E1120] py-2.5 text-xs font-bold uppercase tracking-wider text-[#FDF3D8] shadow-sm transition hover:brightness-110"
                      >
                        <Flame className="h-3.5 w-3.5 text-[#F2CF7E]" />
                        {labels.bookNow}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {settings?.contact?.phone && (
          <p className="mt-10 text-center text-xs text-[#6B4246]">
            Need help choosing the right Pooja or muhurat? Call{" "}
            <strong className="text-[#5E1220]">{settings.contact.phone}</strong>
          </p>
        )}
      </div>

      {/* Pooja Booking Enquiry Modal */}
      <AnimatePresence>
        {bookingService && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeBooking}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[#C9A04A]/70 bg-[#FBF6EA] p-6 text-[#3A1419] shadow-2xl sm:p-7"
            >
              <button
                type="button"
                onClick={closeBooking}
                aria-label="Close"
                className="absolute right-4 top-4 rounded-full border border-[#C9A04A]/45 bg-[#FFFDF8] p-1.5 text-[#5E1220] hover:bg-[#F3E5C8]"
              >
                <X className="h-4 w-4" />
              </button>

              {successData ? (
                <div className="py-6 text-center">
                  <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-700" />
                  <h3 className="font-display mt-4 text-2xl font-bold text-[#5E1220]">
                    Booking Enquiry Received!
                  </h3>
                  <p className="mt-2 text-sm text-[#5A2F34]">
                    Thank you. Guruji&apos;s office will confirm the muhurat, samagri list, and details shortly.
                  </p>

                  <div className="mt-5 space-y-2 rounded-2xl border border-[#C9A04A]/45 bg-[#FFFDF8] p-4 text-left text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#7A5458]">Reference No.</span>
                      <span className="font-mono font-bold text-[#681322]">
                        {successData.reference}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#7A5458]">Selected Pooja</span>
                      <span className="font-semibold text-[#3A1419]">
                        {successData.poojaName}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#7A5458]">Dakshina</span>
                      <span className="font-bold text-[#681322]">
                        {successData.priceLabel}
                      </span>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-2.5">
                    {successData.whatsappUrl && (
                      <a
                        href={successData.whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700"
                      >
                        <MessageCircle className="h-4 w-4" />
                        Contact Guruji on WhatsApp
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={closeBooking}
                      className="rounded-xl border border-[#B88928]/50 bg-[#FFFDF8] px-5 py-2.5 text-xs font-semibold text-[#5E1220] hover:bg-[#F3E5C8]"
                    >
                      Close
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={submitBooking} className="space-y-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E6A22]">
                      Pooja Booking Enquiry
                    </p>
                    <h3 className="font-display mt-1 text-2xl font-bold text-[#5E1220]">
                      {bookingService.name}
                    </h3>
                    <p className="mt-0.5 text-sm font-semibold text-[#7A1828]">
                      Dakshina: {formatPoojaPrice(bookingService)}
                    </p>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5E1220]">
                      Selected Pooja
                    </label>
                    <input
                      readOnly
                      value={`${bookingService.name} (${formatPoojaPrice(bookingService)})`}
                      className="w-full cursor-not-allowed rounded-xl border border-[#C9A04A]/45 bg-[#F2E7CF] px-3.5 py-2.5 text-xs font-semibold text-[#5E1220]"
                    />
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#5E1220]">
                        Customer Name *
                      </label>
                      <input
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Full name"
                        className="w-full rounded-xl border border-[#C9A04A]/50 bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-[#3A1419] focus:border-[#681322] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#5E1220]">
                        Mobile Number *
                      </label>
                      <input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        className="w-full rounded-xl border border-[#C9A04A]/50 bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-[#3A1419] focus:border-[#681322] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-[#5E1220]">
                        Email (Optional)
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full rounded-xl border border-[#C9A04A]/50 bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-[#3A1419] focus:border-[#681322] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-[#5E1220]">
                        <Calendar className="h-3 w-3 text-[#B88928]" />
                        Preferred Date *
                      </label>
                      <input
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full rounded-xl border border-[#C9A04A]/50 bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-[#3A1419] focus:border-[#681322] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 flex items-center gap-1 text-xs font-semibold text-[#5E1220]">
                      <MapPin className="h-3 w-3 text-[#B88928]" />
                      Location / Address *
                    </label>
                    <input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="City, area, or home/venue address"
                      className="w-full rounded-xl border border-[#C9A04A]/50 bg-[#FFFDF8] px-3.5 py-2.5 text-sm text-[#3A1419] focus:border-[#681322] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#5E1220]">
                      Additional Requirements
                    </label>
                    <textarea
                      rows={3}
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      placeholder="Mention family members, gotra, samagri preference, or timing notes..."
                      className="w-full rounded-xl border border-[#C9A04A]/50 bg-[#FFFDF8] px-3.5 py-2 text-sm text-[#3A1419] focus:border-[#681322] focus:outline-none"
                    />
                  </div>

                  {formError && (
                    <p className="rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800">
                      {formError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#B88928] bg-gradient-to-r from-[#6E1425] via-[#81192C] to-[#5E1120] py-3 text-sm font-bold text-[#FDF3D8] shadow-md transition hover:brightness-110 disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Submitting Enquiry...
                      </>
                    ) : (
                      <>
                        <Flame className="h-4 w-4 text-[#F2CF7E]" />
                        Submit Booking Enquiry
                      </>
                    )}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

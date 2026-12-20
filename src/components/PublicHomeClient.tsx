"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { MessageCircle, Phone, Gem, ArrowRight, Sparkles } from "lucide-react";
import type {
  AvailabilityConfig,
  Course,
  Feedback,
  GalleryItem,
  GemstoneProduct,
  PoojaService,
  ServiceType,
  SiteSettings,
  YouTubeVideo,
} from "@/lib/types";
import { useLanguage } from "./LanguageProvider";
import { CelestialBackground } from "./CelestialBackground";
import { HeaderNav } from "./sections/HeaderNav";
import { HeroSection } from "./sections/HeroSection";
import { AboutServicesSection } from "./sections/AboutServicesSection";
import { PoojaServicesSection } from "./sections/PoojaServicesSection";
import { CoursesSection } from "./sections/CoursesSection";
import { AppointmentSection } from "./sections/AppointmentSection";
import { FeedbackVideosGallerySection } from "./sections/FeedbackVideosGallerySection";
import { ContactFooterSection } from "./sections/ContactFooterSection";
import { sanitizePhoneForLink, sanitizeWhatsApp } from "@/lib/utils";

export interface PublicBootstrapData {
  settings: SiteSettings;
  services: ServiceType[];
  courses: Course[];
  gemstones: GemstoneProduct[];
  availability: AvailabilityConfig;
  feedback: Feedback[];
  youtubeVideos: YouTubeVideo[];
  gallery: GalleryItem[];
  poojaServices: PoojaService[];
}

export function PublicHomeClient({ initialData }: { initialData: PublicBootstrapData }) {
  const { locale, setEnabledLocales } = useLanguage();
  const [data, setData] = useState<PublicBootstrapData>(initialData);
  const [preselectedServiceId, setPreselectedServiceId] = useState<string | null>(null);

  useEffect(() => {
    if (data.settings.languages?.enabled?.length) {
      setEnabledLocales(data.settings.languages.enabled);
    }
  }, [data.settings.languages, setEnabledLocales]);

  const refreshData = async () => {
    try {
      const res = await fetch("/api/public/bootstrap", { cache: "no-store" });
      if (res.ok) {
        const next = (await res.json()) as PublicBootstrapData;
        setData(next);
      }
    } catch {
      // ignore transient error
    }
  };

  const handleBookService = (serviceId: string) => {
    setPreselectedServiceId(serviceId);
    const el = document.getElementById("appointment");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="relative min-h-screen">
      <CelestialBackground />
      <HeaderNav settings={data.settings} />
      <main>
        <HeroSection settings={data.settings} />
        <AboutServicesSection
          settings={data.settings}
          services={data.services}
          onBookService={handleBookService}
        />
        <PoojaServicesSection
          initialServices={data.poojaServices}
          settings={data.settings}
        />
        <CoursesSection courses={data.courses} onDataChange={refreshData} />

        {/* Gemstone Suggestion Tagline Banner (Guidance Only — No Sales/Purchase) */}
        <section id="gem-suggestion" className="relative py-10 sm:py-12">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5 }}
              className="glass-card gold-shimmer relative flex flex-col items-center justify-between gap-5 overflow-hidden rounded-3xl px-6 py-7 text-center sm:flex-row sm:px-8 sm:text-left"
            >
              <div className="flex flex-col items-center gap-4 sm:flex-row">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-gold-300/45 bg-gold-400/15 text-gold-200 shadow-[0_0_24px_rgba(217,178,76,0.28)]">
                  <Gem className="h-7 w-7" />
                </span>
                <div>
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300">
                    <Sparkles className="h-3 w-3" />
                    {locale === "mr"
                      ? "फक्त योग्य रत्न मार्गदर्शन (विक्री नाही)"
                      : locale === "hi"
                      ? "केवल रत्न परामर्श एवं सुझाव (बिक्री नहीं)"
                      : "Gemstone Guidance Only — Not For Sale"}
                  </p>
                  <p className="font-display mt-1 text-lg font-bold text-gold-100 sm:text-xl">
                    {locale === "mr"
                      ? "कुंडलीच्या अचूक विश्लेषणावरून फक्त योग्य रत्न सुचवले जाते — येथे रत्नांची विक्री किंवा खरेदी केली जात नाही."
                      : locale === "hi"
                      ? "सटीक कुंडली विश्लेषण के आधार पर केवल उपयुक्त रत्न का सुझाव दिया जाता है — यहाँ रत्नों की बिक्री या खरीद नहीं होती।"
                      : "Honest Kundli-based gemstone suggestions only — we do not sell gemstones."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleBookService("srv-gem")}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-gold-300 via-gold-400 to-gold-500 px-5 py-2.5 text-xs font-bold text-cosmos-950 shadow-[0_0_20px_rgba(217,178,76,0.3)] transition hover:brightness-110"
              >
                {locale === "mr"
                  ? "रत्न सल्ला घ्या (₹251)"
                  : locale === "hi"
                  ? "रत्न परामर्श बुक करें (₹251)"
                  : "Get Gem Suggestion (₹251)"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          </div>
        </section>

        <AppointmentSection
          services={data.services}
          settings={data.settings}
          preselectedServiceId={preselectedServiceId}
          onDataChange={refreshData}
        />
        <FeedbackVideosGallerySection
          feedback={data.feedback}
          videos={data.youtubeVideos}
          gallery={data.gallery}
        />
        <ContactFooterSection settings={data.settings} />
      </main>

      {/* Floating Animated Quick Contact Buttons */}
      <div className="fixed bottom-5 right-5 z-30 flex flex-col gap-3">
        <motion.a
          href={`tel:${sanitizePhoneForLink(data.settings.contact.phone)}`}
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.95 }}
          aria-label="Call Now"
          className="relative flex h-12 w-12 items-center justify-center rounded-full border border-gold-200/70 bg-gradient-to-br from-gold-300 to-gold-500 text-cosmos-950 shadow-[0_0_24px_rgba(217,178,76,0.5)]"
        >
          <span className="animate-beacon-ring absolute inset-0 rounded-full border border-gold-200/80" />
          <Phone className="h-5 w-5" />
        </motion.a>
        <motion.a
          href={`https://wa.me/${sanitizeWhatsApp(data.settings.contact.whatsapp)}`}
          target="_blank"
          rel="noreferrer"
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.95 }}
          aria-label="WhatsApp"
          className="relative flex h-12 w-12 items-center justify-center rounded-full border border-emerald-300/70 bg-gradient-to-br from-emerald-400 to-emerald-600 text-cosmos-950 shadow-[0_0_24px_rgba(16,185,129,0.5)]"
        >
          <span className="animate-beacon-ring absolute inset-0 rounded-full border border-emerald-300/80" />
          <MessageCircle className="h-5 w-5" />
        </motion.a>
      </div>
    </div>
  );
}

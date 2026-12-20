"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  Heart,
  Briefcase,
  Compass,
  Calendar,
  Gem,
  Flame,
  Search,
  Award,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import type { ServiceType, SiteSettings } from "@/lib/types";
import { useLanguage } from "../LanguageProvider";
import { formatINR, loc, locList } from "@/lib/utils";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  sparkles: Sparkles,
  heart: Heart,
  briefcase: Briefcase,
  compass: Compass,
  calendar: Calendar,
  gem: Gem,
  flame: Flame,
  search: Search,
};

interface AboutServicesSectionProps {
  settings: SiteSettings;
  services: ServiceType[];
  onBookService: (serviceId: string) => void;
}

export function AboutServicesSection({
  settings,
  services,
  onBookService,
}: AboutServicesSectionProps) {
  const { locale, t } = useLanguage();

  const stats = [
    { value: `${settings.experienceYears}+`, label: t.about.expYears },
    { value: `${settings.consultationsCount.toLocaleString("en-IN")}+`, label: t.about.consultations },
    { value: `${settings.studentsCount.toLocaleString("en-IN")}+`, label: t.about.students },
  ];

  return (
    <section id="about" className="relative py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* About Split */}
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-5"
          >
            <div className="relative mx-auto max-w-md">
              <div className="absolute -inset-3 rounded-3xl border border-gold-300/25 bg-gold-400/5 blur-sm" />
              <div className="relative overflow-hidden rounded-3xl border border-gold-300/40 bg-cosmos-900 shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={settings.astrologerPhotoUrl || "/images/astrologer-placeholder.jpg"}
                  alt={loc(settings.astrologerName, locale)}
                  className="aspect-[3/4] w-full object-cover object-top"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-cosmos-950 via-cosmos-950/80 to-transparent p-5">
                  <p className="font-display text-lg font-bold text-gold-100">
                    {loc(settings.astrologerName, locale)}
                  </p>
                  <p className="text-xs text-gold-200/80">
                    {loc(settings.astrologerRole, locale)}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-7"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
              {t.about.eyebrow}
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-gold-foil sm:text-4xl">
              {t.about.title}
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-ivory/82 sm:text-base">
              {loc(settings.aboutIntro, locale)}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ivory/72">
              {loc(settings.aboutApproach, locale)}
            </p>

            {/* Stats Row */}
            <div className="mt-7 grid grid-cols-3 gap-3 sm:gap-4">
              {stats.map((st) => (
                <div
                  key={st.label}
                  className="glass-card rounded-2xl p-4 text-center"
                >
                  <p className="font-display text-2xl font-bold text-gold-foil sm:text-3xl">
                    {st.value}
                  </p>
                  <p className="mt-1 text-[11px] text-ivory/70">{st.label}</p>
                </div>
              ))}
            </div>

            {/* Qualifications & Expertise */}
            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              <div className="glass-card rounded-2xl p-5">
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold-200">
                  <Award className="h-4 w-4 text-gold-300" />
                  {t.about.qualifications}
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-ivory/80">
                  {locList(settings.qualifications, locale).map((q, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-300" />
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold-200">
                  <Sparkles className="h-4 w-4 text-gold-300" />
                  {t.about.expertise}
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {locList(settings.expertiseAreas, locale).map((item, idx) => (
                    <span
                      key={idx}
                      className="rounded-full border border-gold-300/30 bg-gold-400/10 px-3 py-1 text-[11px] font-medium text-gold-100"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="gold-divider my-16" />

        {/* Services Grid */}
        <div id="services">
          <div className="mb-10 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
              {t.nav.services}
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-gold-foil sm:text-4xl">
              {t.about.servicesTitle}
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((srv, idx) => {
              const Icon = ICON_MAP[srv.icon] || Sparkles;
              return (
                <motion.div
                  key={srv.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ delay: idx * 0.05, duration: 0.45 }}
                  className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-gold-300/40 bg-gold-400/12 text-gold-200">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="rounded-full border border-gold-300/20 bg-cosmos-950/60 px-2.5 py-0.5 text-[11px] text-ivory/70">
                        {srv.durationMinutes} {t.about.mins}
                      </span>
                    </div>
                    <h3 className="font-display mt-4 text-lg font-semibold text-gold-100">
                      {loc(srv.name, locale)}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-ivory/72">
                      {loc(srv.description, locale)}
                    </p>
                  </div>

                  <div className="mt-5 border-t border-gold-300/15 pt-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      {srv.onlineFee === srv.offlineFee ? (
                        <>
                          <span className="text-ivory/65">{t.about.sameFeeLabel}</span>
                          <strong className="font-display text-base text-gold-200">
                            {formatINR(srv.onlineFee)}
                          </strong>
                        </>
                      ) : (
                        <>
                          <span className="text-ivory/65">
                            {t.about.onlineLabel}:{" "}
                            <strong className="text-gold-200">{formatINR(srv.onlineFee)}</strong>
                          </span>
                          <span className="text-ivory/65">
                            {t.about.offlineLabel}:{" "}
                            <strong className="text-gold-200">{formatINR(srv.offlineFee)}</strong>
                          </span>
                        </>
                      )}
                    </div>
                    {srv.existingCustomerFree && (
                      <p className="mt-2 inline-flex rounded-full border border-emerald-400/35 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        {t.about.existingFreeBadge}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => onBookService(srv.id)}
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-gold-300/35 bg-gold-400/10 py-2 text-xs font-semibold text-gold-100 transition hover:border-gold-200 hover:bg-gold-400/20"
                    >
                      {t.about.bookService}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

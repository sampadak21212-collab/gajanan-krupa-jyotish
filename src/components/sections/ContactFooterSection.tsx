"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Clock,
  Copy,
  Check,
  ExternalLink,
  Youtube,
  Instagram,
  Facebook,
  Send,
  X,
  ShieldCheck,
} from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { useLanguage } from "../LanguageProvider";
import { AnimatedLogo } from "../AnimatedLogo";
import { loc, sanitizePhoneForLink, sanitizeWhatsApp } from "@/lib/utils";

export function ContactFooterSection({ settings }: { settings: SiteSettings }) {
  const { locale, t } = useLanguage();
  const [copied, setCopied] = useState<string | null>(null);
  const [legalModal, setLegalModal] = useState<"privacy" | "terms" | null>(null);
  const c = settings.contact;

  const copyText = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopied(key);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      // ignore
    }
  };

  const contactCards = [
    {
      key: "phone",
      icon: Phone,
      label: t.contact.phoneLabel,
      value: c.phone,
      href: `tel:${sanitizePhoneForLink(c.phone)}`,
      ring: "border-gold-300/60",
      badgeBg: "bg-gold-400/15 text-gold-200",
    },
    {
      key: "whatsapp",
      icon: MessageCircle,
      label: t.contact.whatsappLabel,
      value: c.whatsapp,
      href: `https://wa.me/${sanitizeWhatsApp(c.whatsapp)}`,
      ring: "border-emerald-400/60",
      badgeBg: "bg-emerald-500/15 text-emerald-300",
    },
    {
      key: "email",
      icon: Mail,
      label: t.contact.emailLabel,
      value: c.email,
      href: `mailto:${c.email}`,
      ring: "border-sky-300/60",
      badgeBg: "bg-sky-500/15 text-sky-300",
    },
    {
      key: "address",
      icon: MapPin,
      label: t.contact.addressLabel,
      value: loc(c.address, locale),
      href: c.mapUrl,
      ring: "border-saffron-400/60",
      badgeBg: "bg-saffron-500/15 text-saffron-400",
    },
  ];

  const socials = [
    { icon: Youtube, href: settings.social.youtube, label: "YouTube" },
    { icon: Instagram, href: settings.social.instagram, label: "Instagram" },
    { icon: Facebook, href: settings.social.facebook, label: "Facebook" },
    { icon: Send, href: settings.social.telegram, label: "Telegram" },
  ].filter((s) => s.href);

  return (
    <>
      <section id="contact" className="relative py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-gold-300">
              {t.contact.eyebrow}
            </p>
            <h2 className="font-display mt-2 text-3xl font-bold text-gold-foil sm:text-4xl">
              {t.contact.title}
            </h2>
            <p className="mt-3 text-sm text-ivory/75">{t.contact.subtitle}</p>
            {c.isPlaceholder && (
              <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-saffron-400/40 bg-saffron-500/10 px-4 py-1 text-xs font-medium text-saffron-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-saffron-400" />
                {t.contact.placeholderBanner}
              </p>
            )}
          </div>

          {/* Animated Contact Cards Grid */}
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {contactCards.map((card, idx) => {
              const Icon = card.icon;
              const isCopied = copied === card.key;
              return (
                <motion.div
                  key={card.key}
                  initial={{ opacity: 0, y: 26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.08, duration: 0.5 }}
                  whileHover={{ y: -6, scale: 1.02 }}
                  className="glass-card gold-shimmer group relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 transition-shadow hover:shadow-[0_0_38px_-10px_rgba(236,208,120,0.45)]"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <span
                        className={`relative flex h-12 w-12 items-center justify-center rounded-2xl border ${card.ring} ${card.badgeBg}`}
                      >
                        <span
                          className={`animate-beacon-ring absolute inset-0 rounded-2xl border ${card.ring}`}
                        />
                        <Icon className="h-5 w-5 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110" />
                      </span>

                      <button
                        type="button"
                        onClick={() => copyText(card.key, card.value)}
                        className="inline-flex items-center gap-1 rounded-full border border-gold-300/25 bg-cosmos-950/70 px-2.5 py-1 text-[10px] font-semibold text-gold-200 transition hover:border-gold-200/70"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-300" />
                            {t.contact.copied}
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            {t.contact.copy}
                          </>
                        )}
                      </button>
                    </div>

                    <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-300/80">
                      {card.label}
                    </p>
                    <p className="mt-1.5 break-words text-sm font-semibold leading-snug text-ivory">
                      {card.value}
                    </p>
                  </div>

                  <a
                    href={card.href}
                    target={card.href.startsWith("http") ? "_blank" : undefined}
                    rel={card.href.startsWith("http") ? "noreferrer" : undefined}
                    className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-gold-200 transition group-hover:translate-x-1"
                  >
                    {card.key === "address" ? t.contact.openMap : card.label}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </motion.div>
              );
            })}
          </div>

          {/* Animated Hours + Social Ribbon */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl px-6 py-4 sm:flex-row"
          >
            <div className="flex items-center gap-3 text-sm text-ivory/90">
              <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-emerald-400/45 bg-emerald-500/15 text-emerald-300">
                <span className="animate-beacon-ring absolute inset-0 rounded-full border border-emerald-400/50" />
                <Clock className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-300">
                  {t.contact.hoursLabel}
                </p>
                <p className="text-xs font-medium text-ivory sm:text-sm">
                  {loc(c.openingHours, locale)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="mr-1 text-xs text-ivory/60">{t.contact.socialLabel}:</span>
              {socials.map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-300/35 bg-cosmos-950/70 text-gold-200 transition hover:-translate-y-1 hover:border-gold-200 hover:shadow-[0_0_16px_rgba(236,208,120,0.4)]"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gold-300/20 bg-cosmos-950/90 py-14">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <div className="flex items-center gap-3">
              <AnimatedLogo
                logoUrl={settings.logoUrl}
                isPlaceholder={settings.logoIsPlaceholder}
                size="sm"
              />
              <div>
                <p className="font-display text-base font-bold text-gold-foil">
                  {loc(settings.businessName, locale)}
                </p>
                <p className="text-[11px] text-ivory/60">
                  {loc(settings.astrologerRole, locale)}
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-ivory/65">
              {loc(settings.tagline, locale)}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">
              {t.footer.quickLinks}
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-ivory/75">
              <li><a href="/#about" className="hover:text-gold-200">{t.nav.about}</a></li>
              <li><Link href="/pooja-services" className="hover:text-gold-200">{t.nav.pooja}</Link></li>
              <li><a href="/#courses" className="hover:text-gold-200">{t.nav.courses}</a></li>
              <li><a href="/#appointment" className="hover:text-gold-200">{t.nav.appointment}</a></li>
              <li><a href="/#gallery" className="hover:text-gold-200">{t.nav.gallery}</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">
              {t.footer.contactTitle}
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-ivory/75">
              <li>{c.phone}</li>
              <li>{c.email}</li>
              <li>{loc(c.address, locale)}</li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">
              {t.footer.hoursTitle}
            </h4>
            <p className="mt-3 text-xs leading-relaxed text-ivory/75">
              {loc(c.openingHours, locale)}
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs">
              <button
                type="button"
                onClick={() => setLegalModal("privacy")}
                className="text-gold-200/80 hover:text-gold-100 underline"
              >
                {t.footer.privacy}
              </button>
              <button
                type="button"
                onClick={() => setLegalModal("terms")}
                className="text-gold-200/80 hover:text-gold-100 underline"
              >
                {t.footer.terms}
              </button>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 text-gold-300 hover:text-gold-100"
              >
                <ShieldCheck className="h-3 w-3" />
                {t.nav.admin}
              </Link>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-7xl border-t border-gold-300/15 px-4 pt-6 text-center text-[11px] text-ivory/50 sm:px-6 lg:px-8">
          © {new Date().getFullYear()} {loc(settings.businessName, locale)}. {t.footer.rights}
        </div>
      </footer>

      {/* Privacy / Terms Modal */}
      <AnimatePresence>
        {legalModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLegalModal(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card relative w-full max-w-md rounded-2xl p-6"
            >
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="absolute right-4 top-4 rounded-full border border-gold-300/25 p-1.5 text-ivory/70 hover:text-gold-200"
              >
                <X className="h-4 w-4" />
              </button>
              <h3 className="font-display text-xl font-bold text-gold-foil">
                {legalModal === "privacy" ? t.footer.privacy : t.footer.terms}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-ivory/80">
                {legalModal === "privacy" ? t.footer.privacyBody : t.footer.termsBody}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

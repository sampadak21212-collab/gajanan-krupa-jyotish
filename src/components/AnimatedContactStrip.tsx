"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  Clock,
  Check,
  Copy,
  Sparkles,
} from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";
import { loc, sanitizePhoneForLink, sanitizeWhatsApp } from "@/lib/utils";

interface AnimatedContactStripProps {
  settings: SiteSettings;
}

export function TopContactMarquee({ settings }: AnimatedContactStripProps) {
  const { locale, t } = useLanguage();
  const c = settings.contact;

  const items = [
    {
      icon: Phone,
      text: `${t.hero.callNow}: ${c.phone}`,
      href: `tel:${sanitizePhoneForLink(c.phone)}`,
      tone: "text-gold-200",
    },
    {
      icon: MessageCircle,
      text: `${t.hero.whatsappNow}: ${c.whatsapp}`,
      href: `https://wa.me/${sanitizeWhatsApp(c.whatsapp)}`,
      tone: "text-emerald-300",
    },
    {
      icon: Mail,
      text: c.email,
      href: `mailto:${c.email}`,
      tone: "text-gold-200",
    },
    {
      icon: Clock,
      text: loc(c.openingHours, locale),
      href: "#contact",
      tone: "text-ivory/85",
    },
    {
      icon: MapPin,
      text: loc(c.address, locale),
      href: c.mapUrl,
      tone: "text-saffron-400",
    },
  ];

  const loop = [...items, ...items];

  return (
    <div className="relative overflow-hidden border-b border-gold-400/20 bg-cosmos-950/90 py-1.5 backdrop-blur-md">
      <div className="animate-marquee flex items-center gap-8 px-4 text-xs">
        {loop.map((item, idx) => {
          const Icon = item.icon;
          return (
            <a
              key={idx}
              href={item.href}
              target={item.href.startsWith("http") ? "_blank" : undefined}
              rel={item.href.startsWith("http") ? "noreferrer" : undefined}
              className="group flex shrink-0 items-center gap-2 whitespace-nowrap transition-opacity hover:opacity-100"
            >
              <span className="relative flex h-5 w-5 items-center justify-center">
                <span className="animate-beacon-ring absolute inset-0 rounded-full border border-gold-300/40" />
                <Icon className={`h-3.5 w-3.5 ${item.tone}`} />
              </span>
              <span className="font-medium tracking-wide text-ivory/85 group-hover:text-gold-200">
                {item.text}
              </span>
              <Sparkles className="ml-4 h-2.5 w-2.5 text-gold-400/45" />
            </a>
          );
        })}
      </div>
    </div>
  );
}

export function HeroAnimatedContacts({ settings }: AnimatedContactStripProps) {
  const { locale, t } = useLanguage();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const c = settings.contact;

  const copyValue = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const pills = [
    {
      key: "phone",
      icon: Phone,
      label: t.hero.callNow,
      value: c.phone,
      href: `tel:${sanitizePhoneForLink(c.phone)}`,
      accent: "from-gold-400/20 to-gold-600/10 border-gold-300/40 text-gold-100",
      pulseColor: "bg-gold-300",
    },
    {
      key: "whatsapp",
      icon: MessageCircle,
      label: t.hero.whatsappNow,
      value: c.whatsapp,
      href: `https://wa.me/${sanitizeWhatsApp(c.whatsapp)}`,
      accent: "from-emerald-500/20 to-emerald-700/10 border-emerald-400/40 text-emerald-100",
      pulseColor: "bg-emerald-400",
    },
    {
      key: "email",
      icon: Mail,
      label: t.hero.emailNow,
      value: c.email,
      href: `mailto:${c.email}`,
      accent: "from-sky-400/15 to-cosmos-700/25 border-gold-300/30 text-gold-100",
      pulseColor: "bg-sky-300",
    },
    {
      key: "location",
      icon: MapPin,
      label: t.hero.visitUs,
      value: loc(c.address, locale),
      href: c.mapUrl,
      accent: "from-saffron-500/20 to-cosmos-800/30 border-saffron-400/35 text-ivory",
      pulseColor: "bg-saffron-400",
    },
  ];

  return (
    <div className="mt-7 space-y-2.5">
      {c.isPlaceholder && (
        <div className="inline-flex items-center gap-2 rounded-full border border-saffron-400/35 bg-saffron-500/10 px-3 py-1 text-[11px] font-medium text-saffron-400">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-saffron-400" />
          {t.hero.placeholderContactBadge}
        </div>
      )}

      <div className="grid gap-2.5 sm:grid-cols-2">
        {pills.map((pill, i) => {
          const Icon = pill.icon;
          const isCopied = copiedKey === pill.key;
          return (
            <motion.div
              key={pill.key}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 + i * 0.08, duration: 0.5 }}
              whileHover={{ y: -3, scale: 1.015 }}
              className={`gold-shimmer group relative flex items-center justify-between gap-2 overflow-hidden rounded-xl border bg-gradient-to-r px-3.5 py-2.5 backdrop-blur-md transition-shadow hover:shadow-[0_0_24px_-6px_rgba(236,208,120,0.45)] ${pill.accent}`}
            >
              <a
                href={pill.href}
                target={pill.href.startsWith("http") ? "_blank" : undefined}
                rel={pill.href.startsWith("http") ? "noreferrer" : undefined}
                className="flex min-w-0 flex-1 items-center gap-3"
              >
                <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold-200/30 bg-cosmos-950/60">
                  <span
                    className={`animate-beacon-ring absolute inset-0 rounded-lg border border-current opacity-50`}
                  />
                  <Icon className="h-4 w-4 text-gold-200 transition-transform duration-300 group-hover:scale-110" />
                  <span
                    className={`absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full ${pill.pulseColor}`}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-200/75">
                    {pill.label}
                  </span>
                  <span className="block truncate text-xs font-semibold text-ivory sm:text-[13px]">
                    {pill.value}
                  </span>
                </span>
              </a>
              <button
                type="button"
                onClick={() => copyValue(pill.key, pill.value)}
                aria-label={`Copy ${pill.label}`}
                className="shrink-0 rounded-lg border border-gold-300/20 bg-cosmos-950/50 p-1.5 text-gold-200/80 transition hover:border-gold-300/60 hover:text-gold-100"
              >
                <AnimatePresence mode="wait">
                  {isCopied ? (
                    <motion.span
                      key="ok"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.5, opacity: 0 }}
                      className="flex items-center gap-1 text-[10px] text-emerald-300"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="cp"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

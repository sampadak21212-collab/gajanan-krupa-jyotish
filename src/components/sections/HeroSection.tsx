"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  CalendarCheck2,
  BookOpen,
  PhoneCall,
  Sparkles,
  Clock,
  ArrowDown,
  Youtube,
  Instagram,
  Facebook,
  Send,
} from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { useLanguage } from "../LanguageProvider";
import { AnimatedLogo } from "../AnimatedLogo";
import { HeroAnimatedContacts } from "../AnimatedContactStrip";
import { loc } from "@/lib/utils";

export function HeroSection({ settings }: { settings: SiteSettings }) {
  const { locale, t } = useLanguage();

  const socials = [
    { icon: Youtube, href: settings.social.youtube, label: "YouTube" },
    { icon: Instagram, href: settings.social.instagram, label: "Instagram" },
    { icon: Facebook, href: settings.social.facebook, label: "Facebook" },
    { icon: Send, href: settings.social.telegram, label: "Telegram" },
  ].filter((s) => s.href);

  return (
    <section
      id="home"
      className="relative flex min-h-[88vh] flex-col justify-center overflow-hidden pb-16 pt-6 sm:pt-8"
    >
      {/* Background Cosmic Atmosphere */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-banner.jpg"
          alt=""
          className="h-full w-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-cosmos-950 via-cosmos-950/88 to-cosmos-950/50" />
        <div className="absolute inset-0 bg-gradient-to-t from-cosmos-950 via-transparent to-cosmos-950/65" />
      </div>

      {/* Prominent Full-Width Official Banner Showcase */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65 }}
        className="mx-auto mb-8 w-full max-w-7xl px-4 sm:mb-10 sm:px-6 lg:px-8"
      >
        <div className="group relative overflow-hidden rounded-2xl border border-gold-300/60 bg-cosmos-950 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.9),0_0_40px_-10px_rgba(236,208,120,0.38)] sm:rounded-3xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={settings.heroBannerUrl || "/images/gajanan-banner-top.jpg"}
            alt={loc(settings.businessName, locale)}
            className="block h-auto w-full object-cover transition duration-700 group-hover:scale-[1.01]"
          />
          {/* Subtle animated gold shimmer frame kiss */}
          <span
            aria-hidden="true"
            className="gold-shimmer pointer-events-none absolute inset-0 opacity-20 mix-blend-screen"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-gold-100/25 sm:rounded-3xl"
          />
        </div>
      </motion.div>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        {/* Left Column: Hero Copy + CTAs + Animated Contacts */}
        <div className="lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="mb-5 inline-flex items-center gap-2 rounded-full border border-gold-300/35 bg-gold-400/10 px-4 py-1.5 text-xs font-semibold tracking-wide text-gold-200 backdrop-blur"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold-300" />
            <span>{t.hero.badge}</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.65 }}
            className="font-display text-3xl font-bold leading-tight tracking-tight text-ivory sm:text-5xl lg:text-[3.5rem]"
          >
            <span className="text-gold-foil">
              {loc(settings.heroTitle, locale)}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mt-5 max-w-2xl text-sm leading-relaxed text-ivory/80 sm:text-base"
          >
            {loc(settings.heroSubtitle, locale)}
          </motion.p>

          {/* Primary Actions */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.55 }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <a
              href="#appointment"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full bg-gradient-to-r from-gold-200 via-gold-400 to-gold-500 px-6 py-3 text-sm font-bold text-cosmos-950 shadow-[0_0_32px_rgba(217,178,76,0.4)] transition hover:scale-[1.03] hover:brightness-110"
            >
              <CalendarCheck2 className="h-4 w-4" />
              {t.hero.ctaBook}
            </a>
            <a
              href="#courses"
              className="inline-flex items-center gap-2 rounded-full border border-gold-300/45 bg-cosmos-900/75 px-5 py-3 text-sm font-semibold text-gold-100 backdrop-blur transition hover:border-gold-200 hover:bg-gold-400/15"
            >
              <BookOpen className="h-4 w-4 text-gold-300" />
              {t.hero.ctaCourses}
            </a>
            <a
              href="#contact"
              className="inline-flex items-center gap-2 rounded-full border border-ivory/20 bg-cosmos-900/50 px-5 py-3 text-sm font-medium text-ivory/90 backdrop-blur transition hover:border-gold-300/50 hover:text-gold-100"
            >
              <PhoneCall className="h-4 w-4 text-saffron-400" />
              {t.hero.ctaContact}
            </a>
          </motion.div>

          {/* Animated Contact Details Pills */}
          <HeroAnimatedContacts settings={settings} />

          {/* Hours & Social Links */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.65 }}
            className="mt-6 flex flex-wrap items-center gap-4 text-xs text-ivory/70"
          >
            <div className="inline-flex items-center gap-2">
              <Clock className="h-3.5 w-3.5 text-gold-300" />
              <span>{loc(settings.contact.openingHours, locale)}</span>
            </div>
            <div className="flex items-center gap-2">
              {socials.map((s) => {
                const Icon = s.icon;
                return (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-gold-300/25 bg-cosmos-900/70 text-gold-200 transition hover:scale-110 hover:border-gold-200/70 hover:text-gold-100"
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </a>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Right Column: Showcase Animated Logo Placeholder inside Sacred Orbit */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.25, duration: 0.75 }}
          className="flex flex-col items-center justify-center lg:col-span-5"
        >
          <div className="relative flex flex-col items-center justify-center rounded-3xl border border-gold-300/25 bg-cosmos-950/55 px-8 py-10 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85)] backdrop-blur-md">
            {/* Decorative Corner Stars */}
            <Sparkles className="absolute left-5 top-5 h-4 w-4 text-gold-300/60" />
            <Sparkles className="absolute bottom-5 right-5 h-4 w-4 text-gold-300/60" />

            <AnimatedLogo
              logoUrl={settings.logoUrl}
              isPlaceholder={settings.logoIsPlaceholder}
              size="lg"
              label={t.hero.placeholderLogoTag}
              showBadge
            />

            <p className="font-display mt-5 text-center text-xl font-bold tracking-wide text-gold-foil">
              {loc(settings.businessName, locale)}
            </p>
            <p className="mt-1.5 max-w-xs text-center text-xs tracking-wider text-ivory/70">
              {loc(settings.tagline, locale)}
            </p>

            {/* Quick Animated Vedic Zodiac Strip */}
            <div className="mt-5 flex items-center gap-2 text-[11px] text-gold-200/75">
              <span>♈</span><span>♉</span><span>♊</span><span>♋</span>
              <span>♌</span><span>♍</span><span>♎</span><span>♏</span>
              <span>♐</span><span>♑</span><span>♒</span><span>♓</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Scroll indicator */}
      <motion.a
        href="#about"
        animate={{ y: [0, 7, 0] }}
        transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
        className="absolute bottom-5 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-[11px] text-gold-200/65 hover:text-gold-200 sm:flex"
      >
        <span>{t.hero.scrollExplore}</span>
        <ArrowDown className="h-3.5 w-3.5" />
      </motion.a>
    </section>
  );
}

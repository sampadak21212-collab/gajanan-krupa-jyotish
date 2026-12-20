"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ShieldCheck } from "lucide-react";
import type { SiteSettings } from "@/lib/types";
import { useLanguage } from "../LanguageProvider";
import { AnimatedLogo } from "../AnimatedLogo";
import { TopContactMarquee } from "../AnimatedContactStrip";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { loc } from "@/lib/utils";

export function HeaderNav({ settings }: { settings: SiteSettings }) {
  const { locale, t } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { href: "/#about", label: t.nav.about },
    { href: "/pooja-services", label: t.nav.pooja },
    { href: "/#courses", label: t.nav.courses },
    { href: "/#appointment", label: t.nav.appointment },
    { href: "/#feedback", label: t.nav.feedback },
    { href: "/#gallery", label: t.nav.gallery },
    { href: "/#contact", label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 w-full">
      <TopContactMarquee settings={settings} />
      <div
        className={`transition-all duration-300 ${
          scrolled
            ? "border-b border-gold-300/25 bg-cosmos-950/88 shadow-[0_12px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl"
            : "border-b border-gold-400/10 bg-cosmos-950/60 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <AnimatedLogo
              logoUrl={settings.logoUrl}
              isPlaceholder={settings.logoIsPlaceholder}
              size="sm"
              label={t.hero.placeholderLogoTag}
            />
            <div className="min-w-0">
              <span className="font-display block truncate text-sm font-bold tracking-wide text-gold-foil sm:text-base">
                {loc(settings.businessName, locale)}
              </span>
              <span className="hidden text-[10px] tracking-[0.14em] text-ivory/60 sm:block">
                {settings.logoIsPlaceholder && !settings.logoUrl
                  ? t.hero.placeholderLogoTag
                  : loc(settings.tagline, locale)}
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium tracking-wide text-ivory/80 transition hover:bg-gold-400/10 hover:text-gold-200"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 rounded-full border border-gold-300/35 bg-gold-400/10 px-3 py-1.5 text-xs font-semibold text-gold-200 transition hover:border-gold-200/70 hover:bg-gold-400/20 sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.nav.admin}
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gold-300/30 bg-cosmos-900/80 text-gold-200 lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-gold-300/25 bg-cosmos-950/95 backdrop-blur-xl lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2 px-4 py-4">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-gold-300/15 bg-cosmos-900/70 px-3 py-2.5 text-center text-xs font-medium text-ivory/90 transition hover:border-gold-300/45 hover:text-gold-200"
                >
                  {item.label}
                </a>
              ))}
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="col-span-2 flex items-center justify-center gap-2 rounded-xl border border-gold-300/40 bg-gold-400/15 px-3 py-2.5 text-xs font-semibold text-gold-100"
              >
                <ShieldCheck className="h-4 w-4" />
                {t.nav.admin}
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

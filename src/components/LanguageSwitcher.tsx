"use client";

import React from "react";
import { motion } from "framer-motion";
import { Globe } from "lucide-react";
import { LOCALE_LABELS } from "@/lib/i18n";
import type { Locale } from "@/lib/types";
import { useLanguage } from "./LanguageProvider";

export function LanguageSwitcher() {
  const { locale, setLocale, enabledLocales } = useLanguage();
  const options: Locale[] = (["mr", "hi", "en"] as Locale[]).filter((l) =>
    enabledLocales.includes(l)
  );

  return (
    <div
      role="group"
      aria-label="Language Selector"
      className="inline-flex items-center gap-0.5 rounded-full border border-gold-300/35 bg-cosmos-900/85 p-0.5 backdrop-blur-md"
    >
      <Globe className="ml-2 mr-1 hidden h-3.5 w-3.5 text-gold-300 sm:block" />
      {options.map((lang) => {
        const active = locale === lang;
        return (
          <button
            key={lang}
            type="button"
            onClick={() => setLocale(lang)}
            className={`relative rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors sm:px-3 sm:text-xs ${
              active ? "text-cosmos-950" : "text-ivory/80 hover:text-gold-200"
            }`}
          >
            {active && (
              <motion.span
                layoutId="langPill"
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                className="absolute inset-0 rounded-full bg-gradient-to-r from-gold-200 via-gold-300 to-gold-400 shadow-[0_0_16px_rgba(236,208,120,0.45)]"
              />
            )}
            <span className="relative z-10">{LOCALE_LABELS[lang]}</span>
          </button>
        );
      })}
    </div>
  );
}

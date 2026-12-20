"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface AnimatedLogoProps {
  logoUrl?: string;
  isPlaceholder?: boolean;
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
  showBadge?: boolean;
}

const SIZE_MAP = {
  sm: { box: "h-12 w-12", inner: "h-8 w-8", orbit: "h-[3px] w-[3px]", ring: "h-14 w-14" },
  md: { box: "h-16 w-16", inner: "h-11 w-11", orbit: "h-1.5 w-1.5", ring: "h-[74px] w-[74px]" },
  lg: { box: "h-28 w-28 sm:h-32 sm:w-32", inner: "h-20 w-20", orbit: "h-2 w-2", ring: "h-36 w-36 sm:h-40 sm:w-40" },
};

export function AnimatedLogo({
  logoUrl,
  isPlaceholder = true,
  size = "sm",
  label = "Logo Placeholder",
  className,
  showBadge = false,
}: AnimatedLogoProps) {
  const s = SIZE_MAP[size];

  return (
    <motion.div
      whileHover={{ scale: 1.07 }}
      transition={{ type: "spring", stiffness: 260, damping: 18 }}
      className={cn("group relative inline-flex flex-col items-center justify-center", className)}
      title={isPlaceholder ? `${label} — Replace in Admin Settings` : undefined}
    >
      <div className={cn("relative flex items-center justify-center", s.box)}>
        {/* Ambient golden pulse aura */}
        <span
          aria-hidden="true"
          className="animate-sacred-pulse absolute inset-0 rounded-full bg-gold-400/20 blur-xl"
        />

        {/* Outer rotating zodiac dash ring */}
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          className={cn(
            "animate-spin-slow absolute pointer-events-none opacity-80 group-hover:opacity-100",
            s.ring
          )}
          fill="none"
        >
          <circle
            cx="60"
            cy="60"
            r="56"
            stroke="url(#gkjRingGrad)"
            strokeWidth="1.2"
            strokeDasharray="4 6"
          />
          {Array.from({ length: 12 }).map((_, i) => {
            const ang = (i * 30 * Math.PI) / 180;
            const x = 60 + Math.cos(ang) * 56;
            const y = 60 + Math.sin(ang) * 56;
            return <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2 : 1.1} fill="#F6E09E" />;
          })}
          <defs>
            <linearGradient id="gkjRingGrad" x1="0" y1="0" x2="120" y2="120">
              <stop offset="0%" stopColor="#FFF2C6" />
              <stop offset="50%" stopColor="#D9B24C" />
              <stop offset="100%" stopColor="#9A711B" />
            </linearGradient>
          </defs>
        </svg>

        {/* Orbiting star planet dot */}
        <motion.span
          aria-hidden="true"
          animate={{ rotate: 360 }}
          transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute inset-[-6px]"
        >
          <span
            className={cn(
              "absolute left-1/2 top-0 -translate-x-1/2 rounded-full bg-gold-100",
              s.orbit
            )}
            style={{ boxShadow: "0 0 10px 2px rgba(246, 224, 158, 0.9)" }}
          />
        </motion.span>

        {/* Inner emblem circle */}
        <div
          className={cn(
            "relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border border-gold-300/60 bg-gradient-to-br from-cosmos-700 via-cosmos-900 to-cosmos-950 shadow-[0_0_25px_rgba(217,178,76,0.28)]"
          )}
        >
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt="Gajanan Krupa Jyotish Logo"
              className="h-full w-full object-cover object-top"
            />
          ) : (
            /* Animated Sacred Geometry Placeholder Mark */
            <svg viewBox="0 0 80 80" className={cn("animate-spin-reverse-slow", s.inner)} fill="none">
              <defs>
                <linearGradient id="lotusGold" x1="0" y1="0" x2="80" y2="80">
                  <stop offset="0%" stopColor="#FFF6D6" />
                  <stop offset="50%" stopColor="#E5BF62" />
                  <stop offset="100%" stopColor="#C0932E" />
                </linearGradient>
              </defs>
              {/* Sacred 8-point star / Lakshmi yantra placeholder */}
              <polygon
                points="40,6 49,31 74,40 49,49 40,74 31,49 6,40 31,31"
                stroke="url(#lotusGold)"
                strokeWidth="1.8"
                fill="rgba(217,178,76,0.1)"
              />
              <polygon
                points="40,6 49,31 74,40 49,49 40,74 31,49 6,40 31,31"
                stroke="url(#lotusGold)"
                strokeWidth="1.3"
                fill="rgba(217,178,76,0.06)"
                transform="rotate(45 40 40)"
              />
              <circle cx="40" cy="40" r="14" stroke="url(#lotusGold)" strokeWidth="1.4" />
              <circle cx="40" cy="40" r="5" fill="url(#lotusGold)" />
            </svg>
          )}

          {/* Subtle glass glint sweep */}
          <span
            aria-hidden="true"
            className="gold-shimmer pointer-events-none absolute inset-0 rounded-full opacity-55"
          />

          {/* Tiny "LOGO" center overlay when placeholder in large hero view */}
          {!logoUrl && size === "lg" && (
            <span className="absolute bottom-2 rounded-full border border-gold-300/40 bg-cosmos-950/85 px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-gold-200 backdrop-blur">
              Your Logo
            </span>
          )}
        </div>
      </div>

      {showBadge && isPlaceholder && !logoUrl && (
        <span className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-gold-400/35 bg-cosmos-900/80 px-3 py-0.5 text-[10px] font-medium tracking-wider text-gold-200/90 backdrop-blur">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-saffron-400" />
          {label}
        </span>
      )}
    </motion.div>
  );
}

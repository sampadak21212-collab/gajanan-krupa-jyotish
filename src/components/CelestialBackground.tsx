"use client";

import React from "react";

// Deterministic star positions so SSR and client match cleanly
const STARS = Array.from({ length: 46 }, (_, i) => {
  const seed = (i * 9301 + 49297) % 233280;
  const x = (seed / 233280) * 100;
  const seed2 = (seed * 9301 + 49297) % 233280;
  const y = (seed2 / 233280) * 100;
  const size = 1 + (i % 3) * 0.8;
  const dur = 3 + (i % 5) * 1.1;
  const delay = (i % 7) * 0.65;
  return { x, y, size, dur, delay };
});

export function CelestialBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Twinkling starfield */}
      {STARS.map((s, idx) => (
        <span
          key={idx}
          className="animate-twinkle absolute rounded-full bg-gold-200"
          style={
            {
              left: `${s.x.toFixed(2)}%`,
              top: `${s.y.toFixed(2)}%`,
              width: `${s.size}px`,
              height: `${s.size}px`,
              "--twinkle-dur": `${s.dur}s`,
              "--twinkle-delay": `${s.delay}s`,
              boxShadow: "0 0 8px rgba(246, 224, 158, 0.7)",
            } as React.CSSProperties
          }
        />
      ))}

      {/* Large translucent rotating sacred mandala in upper right */}
      <svg
        viewBox="0 0 600 600"
        className="animate-spin-slow absolute -right-44 -top-36 h-[560px] w-[560px] opacity-[0.06]"
        fill="none"
      >
        <circle cx="300" cy="300" r="280" stroke="#ECD078" strokeWidth="1" />
        <circle cx="300" cy="300" r="240" stroke="#ECD078" strokeWidth="1" strokeDasharray="6 8" />
        <circle cx="300" cy="300" r="190" stroke="#ECD078" strokeWidth="1" />
        <circle cx="300" cy="300" r="120" stroke="#ECD078" strokeWidth="1" />
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i * 30 * Math.PI) / 180;
          const x2 = 300 + Math.cos(angle) * 280;
          const y2 = 300 + Math.sin(angle) * 280;
          return <line key={i} x1="300" y1="300" x2={x2} y2={y2} stroke="#ECD078" strokeWidth="0.8" />;
        })}
        <rect
          x="165"
          y="165"
          width="270"
          height="270"
          stroke="#ECD078"
          strokeWidth="1"
          transform="rotate(45 300 300)"
        />
        <rect x="165" y="165" width="270" height="270" stroke="#ECD078" strokeWidth="1" />
      </svg>

      {/* Secondary faint mandala bottom left */}
      <svg
        viewBox="0 0 500 500"
        className="animate-spin-reverse-slow absolute -bottom-48 -left-44 h-[480px] w-[480px] opacity-[0.05]"
        fill="none"
      >
        <circle cx="250" cy="250" r="220" stroke="#D9B24C" strokeWidth="1" strokeDasharray="4 10" />
        <circle cx="250" cy="250" r="155" stroke="#D9B24C" strokeWidth="1" />
        <polygon
          points="250,55 418,348 82,348"
          stroke="#D9B24C"
          strokeWidth="1"
          fill="none"
        />
        <polygon
          points="250,445 418,152 82,152"
          stroke="#D9B24C"
          strokeWidth="1"
          fill="none"
        />
      </svg>
    </div>
  );
}

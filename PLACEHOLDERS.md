# Gajanan Krupa Jyotish — Placeholders & Replacement Guide

You can replace **all placeholder branding, logo, and contact details** directly in the **Admin Panel (`/admin`)** without editing code, OR directly in `src/lib/defaults.ts` (before first run) / `data/store.json`.

## 1. Logo Placeholder (Animated)
- **Default state**: Shows a custom animated sacred-geometry lotus/star emblem with a rotating zodiac ring, orbiting planet dot, and golden shimmer sweep.
- **How to replace**:
  1. Log in at `http://localhost:3000/admin`
  2. Go to **Settings → Brand Logo**
  3. Click **Upload Logo** (PNG, JPG, WebP, or SVG)
  4. Click **Save Settings**
  - Your uploaded logo will automatically sit inside the animated rotating golden celestial ring!

## 2. Contact Details Placeholders (Animated)
- Current placeholders:
  - Phone: `+91 98XXX XXXXX`
  - WhatsApp: `+91 98XXX XXXXX`
  - Email: `contact@gajanankrupa.example`
  - Address: `[Shop / Office No., Street Name, Landmark, City, Maharashtra 411XXX]`
  - Map URL: `https://maps.google.com/?q=Maharashtra+India`
- **How to replace**:
  1. Open `/admin` → **Settings → Contact Details**
  2. Update Phone, WhatsApp, Email, Address (in English, Hindi, Marathi), and Google Maps link
  3. Uncheck **"Show Placeholder Details badge"** once real details are saved
  4. Click **Save Settings**

## 3. Astrologer Name, Qualifications & Portrait
- Portrait placeholder file: `public/images/astrologer-placeholder.jpg`
- Replace the file directly OR update `astrologerPhotoUrl` / bio text in `src/lib/defaults.ts` or `data/store.json`.

## 4. YouTube Videos
- Placeholder video IDs are seeded so players work cleanly.
- Replace them in `/admin` → **Media & Reviews → YouTube Video Embeds** by pasting any YouTube URL or 11-character video ID.

## 5. Admin Credentials & Security Secrets (Before Production!)
- Default local dev login:
  - Email: `admin@gajanankrupa.local`
  - Password: `Gajanan@2026`
- For production deployment, set environment variables:
  - `SESSION_SECRET=<strong-random-string>`
  - `PAYMENT_WEBHOOK_SECRET=<strong-random-string>`
- And swap the simulated verification endpoint (`src/app/api/payments/verify/route.ts`) with live Razorpay order + signed webhook verification (`x-razorpay-signature`).

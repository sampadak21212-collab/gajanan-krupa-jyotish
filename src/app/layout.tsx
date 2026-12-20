import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Gajanan Krupa Jyotish | Vedic Astrology, Pooja Services & Consultations",
  description:
    "Authentic Vedic astrology consultations, sacred Pooja services, structured Jyotish courses, and honest gemstone suggestions in Marathi, Hindi, and English.",
  openGraph: {
    title: "Gajanan Krupa Jyotish | Sacred Vedic Astrology",
    description:
      "Book online or offline consultations, sacred Pooja services, and astrology courses in Marathi, Hindi & English.",
    type: "website",
    locale: "en_IN",
    images: ["/images/gajanan-banner-top.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="mr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-gold-400/30 selection:text-gold-100">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}

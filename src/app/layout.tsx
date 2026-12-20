import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "@/components/LanguageProvider";

export const metadata: Metadata = {
  title: "Gajanan Krupa Jyotish | Vedic Astrology, Courses, Gemstones & Consultations",
  description:
    "Authentic Vedic astrology consultations (online & in-person), structured Jyotish courses, and energised natural gemstones in Marathi, Hindi, and English.",
  openGraph: {
    title: "Gajanan Krupa Jyotish | Sacred Vedic Astrology",
    description:
      "Book online or offline consultations, enrol in astrology courses, and explore certified gemstones in Marathi, Hindi & English.",
    type: "website",
    locale: "en_IN",
    images: ["/images/hero-banner.jpg"],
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

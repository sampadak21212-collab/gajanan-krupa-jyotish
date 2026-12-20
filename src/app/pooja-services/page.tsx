import type { Metadata } from "next";
import { readStoreAsync, sanitizePublicStore } from "@/lib/store";
import { HeaderNav } from "@/components/sections/HeaderNav";
import { PoojaServicesSection } from "@/components/sections/PoojaServicesSection";
import { ContactFooterSection } from "@/components/sections/ContactFooterSection";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Sacred Pooja Services | Gajanan Krupa Jyotish",
  description:
    "Browse authentic Vedic Pooja Services, Shanti rituals, Shraddha rites, Vastu Shanti, and Vedic Lagna packages sorted transparently by Dakshina.",
};

export default async function PoojaServicesPage() {
  const store = await readStoreAsync();
  const publicData = sanitizePublicStore(store);

  return (
    <div className="min-h-screen bg-cosmos-950">
      <HeaderNav settings={publicData.settings} />
      <main>
        <PoojaServicesSection
          initialServices={publicData.poojaServices}
          settings={publicData.settings}
          isDedicatedPage
        />
      </main>
      <ContactFooterSection settings={publicData.settings} />
    </div>
  );
}

import { readStoreAsync, sanitizePublicStore } from "@/lib/store";
import { PublicHomeClient } from "@/components/PublicHomeClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const store = await readStoreAsync();
  const initialData = sanitizePublicStore(store);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: initialData.settings.businessName.en,
    description: initialData.settings.heroSubtitle.en,
    telephone: initialData.settings.contact.phone,
    email: initialData.settings.contact.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: initialData.settings.contact.address.en,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicHomeClient initialData={initialData} />
    </>
  );
}

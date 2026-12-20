import type { PoojaService } from "./types";

export function createSeedPoojaServices(): PoojaService[] {
  const now = new Date().toISOString();
  const base: Array<{
    id: string;
    name: string;
    slug: string;
    description: string;
    price: number;
    minPrice?: number | null;
    maxPrice?: number | null;
    priceType: "fixed" | "range";
    category: string;
    image: string;
    displayOrder: number;
  }> = [
    {
      id: "pooja-abhishek",
      name: "Abhishek",
      slug: "abhishek",
      description:
        "Sacred Vedic bathing ritual with mantra chanting to invoke peace, vitality, spiritual purification, and divine blessings.",
      price: 751,
      priceType: "fixed",
      category: "Daily & Auspicious",
      image: "/images/pooja-abhishek.svg",
      displayOrder: 1,
    },
    {
      id: "pooja-satyanarayan",
      name: "Satyanarayan Pooja",
      slug: "satyanarayan-pooja",
      description:
        "Auspicious Lord Vishnu pooja and katha performed for family harmony, gratitude, prosperity, and milestone celebrations.",
      price: 1100,
      priceType: "fixed",
      category: "Daily & Auspicious",
      image: "/images/pooja-katha.svg",
      displayOrder: 2,
    },
    {
      id: "pooja-ganpati-sthapana",
      name: "Ganpati Poojan and Sthapana",
      slug: "ganpati-poojan-and-sthapana",
      description:
        "Traditional invocation and consecration of Lord Ganesha to remove obstacles and bless new beginnings, homes, or ventures.",
      price: 1100,
      priceType: "fixed",
      category: "Daily & Auspicious",
      image: "/images/pooja-ganpati.svg",
      displayOrder: 3,
    },
    {
      id: "pooja-bharani-shraddha",
      name: "Bharani Shraddha",
      slug: "bharani-shraddha",
      description:
        "Dedicated Pitru Paksha ancestral rite performed on Bharani Nakshatra as per classical Vedic and Marathi traditions.",
      price: 1500,
      priceType: "fixed",
      category: "Shraddha & Pitru",
      image: "/images/pooja-shraddha.svg",
      displayOrder: 4,
    },
    {
      id: "pooja-gruhapravesh",
      name: "Gruhapravesh",
      slug: "gruhapravesh",
      description:
        "Auspicious housewarming sanctification welcoming positive energy, protection, and harmony into your new residence.",
      price: 1501,
      priceType: "fixed",
      category: "Home & Vastu",
      image: "/images/gallery-sanctum.jpg",
      displayOrder: 5,
    },
    {
      id: "pooja-varsha-shraddha",
      name: "Varsha Shraddha",
      slug: "varsha-shraddha",
      description:
        "Annual ancestral remembrance ceremony conducted on the exact tithi with authentic Sankalp, Pindadaan, and Vedic chants.",
      price: 2500,
      priceType: "fixed",
      category: "Shraddha & Pitru",
      image: "/images/pooja-shraddha.svg",
      displayOrder: 6,
    },
    {
      id: "pooja-kaal-sarp-shanti",
      name: "Kaal Sarp Shanti",
      slug: "kaal-sarp-shanti",
      description:
        "Specialised Vedic pacification ritual for Rahu-Ketu dosha aimed at relieving persistent delays and restoring inner balance.",
      price: 5500,
      priceType: "fixed",
      category: "Shanti & Dosha",
      image: "/images/pooja-shanti.svg",
      displayOrder: 7,
    },
    {
      id: "pooja-nakshatra-yog-shanti",
      name: "Nakshatra / Yog Shanti",
      slug: "nakshatra-yog-shanti",
      description:
        "Targeted birth-star and planetary yoga pacification ceremony performed with traditional ahutis and sankalp vidhi.",
      price: 5500,
      priceType: "fixed",
      category: "Shanti & Dosha",
      image: "/images/pooja-shanti.svg",
      displayOrder: 8,
    },
    {
      id: "pooja-ark-kumbha-vivah",
      name: "Ark / Kumbha Vivah",
      slug: "ark-kumbha-vivah",
      description:
        "Classical remedial Vedic marriage ritual traditionally recommended prior to wedding ceremonies for planetary harmony.",
      price: 5500,
      priceType: "fixed",
      category: "Sanskar & Vivah",
      image: "/images/pooja-vivah.svg",
      displayOrder: 9,
    },
    {
      id: "pooja-navgraha-shanti",
      name: "Navgraha Shanti",
      slug: "navgraha-shanti",
      description:
        "Comprehensive nine-planet havan and jap ceremony to harmonize planetary influences and invite stability and progress.",
      price: 9000,
      priceType: "fixed",
      category: "Shanti & Dosha",
      image: "/images/pooja-havan.svg",
      displayOrder: 10,
    },
    {
      id: "pooja-laghu-rudra",
      name: "Laghu Rudra",
      slug: "laghu-rudra",
      description:
        "Revered Lord Shiva ritual featuring 121 recitations of Sri Rudram for deep purification, courage, health, and auspicious grace.",
      price: 11000,
      priceType: "fixed",
      category: "Shanti & Dosha",
      image: "/images/pooja-abhishek.svg",
      displayOrder: 11,
    },
    {
      id: "pooja-vastu-shanti",
      name: "Vastu Shanti",
      slug: "vastu-shanti",
      description:
        "Complete residential or commercial Vastu purification and havan balancing the five elements. Pricing varies by property size.",
      price: 12500,
      minPrice: 12500,
      maxPrice: 14500,
      priceType: "range",
      category: "Home & Vastu",
      image: "/images/course-vastu.jpg",
      displayOrder: 12,
    },
    {
      id: "pooja-vedic-lagna",
      name: "Vedic Lagna",
      slug: "vedic-lagna",
      description:
        "Traditional Vedic wedding ceremony (Standard: ₹15,000) guided step-by-step with authentic Sanskrit mantras and sankalps. Also available as a Complete Package (₹25,000).",
      price: 15000,
      priceType: "fixed",
      category: "Sanskar & Vivah",
      image: "/images/pooja-vivah.svg",
      displayOrder: 13,
    },
    {
      id: "pooja-vratbandhan",
      name: "Vratbandhan",
      slug: "vratbandhan",
      description:
        "Sacred Upanayana / Munja thread ceremony initiating spiritual learning and Vedic discipline with complete family vidhi.",
      price: 15000,
      priceType: "fixed",
      category: "Sanskar & Vivah",
      image: "/images/gallery-ritual.jpg",
      displayOrder: 14,
    },
    {
      id: "pooja-jap-dashansh-havan",
      name: "Jap and Dashansh Havan",
      slug: "jap-and-dashansh-havan",
      description:
        "Extended mantra repetition (Jap) followed by a tenth-part sacred fire offering (Dashansh Havan) for lasting planetary relief.",
      price: 23001,
      priceType: "fixed",
      category: "Havan & Yag",
      image: "/images/pooja-havan.svg",
      displayOrder: 15,
    },
    {
      id: "pooja-vedic-lagna-complete",
      name: "Vedic Lagna – Complete Package",
      slug: "vedic-lagna-complete-package",
      description:
        "Comprehensive Vedic wedding package (Complete Package: ₹25,000) covering pre-wedding poojan, full wedding rituals, and concluding blessings. Standard service also available at ₹15,000.",
      price: 25000,
      priceType: "fixed",
      category: "Sanskar & Vivah",
      image: "/images/pooja-vivah.svg",
      displayOrder: 16,
    },
    {
      id: "pooja-navchandi-yag",
      name: "Navchandi Yag",
      slug: "navchandi-yag",
      description:
        "Grand Devi Mahatmya fire ceremony invoking Supreme Goddess Durga for profound protection, removal of obstacles, and abundance.",
      price: 51000,
      priceType: "fixed",
      category: "Havan & Yag",
      image: "/images/pooja-havan.svg",
      displayOrder: 17,
    },
  ];

  return base.map((item) => ({
    ...item,
    minPrice: item.priceType === "range" ? item.minPrice ?? item.price : null,
    maxPrice: item.priceType === "range" ? item.maxPrice ?? item.price : null,
    gallery: [],
    isActive: true,
    createdAt: now,
    updatedAt: now,
  }));
}

import { z } from "zod";
import type { PoojaService } from "./types";
import { formatINR } from "./utils";

export const poojaServiceSchema = z
  .object({
    name: z.string().trim().min(2).max(150),
    description: z.string().trim().min(4).max(1200),
    priceType: z.enum(["fixed", "range"]).default("fixed"),
    price: z.number().finite().min(0).optional(),
    minPrice: z.number().finite().min(0).nullable().optional(),
    maxPrice: z.number().finite().min(0).nullable().optional(),
    category: z.string().trim().min(2).max(80).default("General"),
    image: z.string().trim().min(1).max(500).default("/images/pooja-katha.svg"),
    gallery: z.array(z.string().trim().min(1).max(500)).default([]),
    isActive: z.boolean().default(true),
    displayOrder: z.number().int().min(0).default(0),
  })
  .superRefine((val, ctx) => {
    if (val.priceType === "range") {
      if (typeof val.minPrice !== "number" || typeof val.maxPrice !== "number") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Both minimum and maximum prices are required for range pricing.",
        });
      } else if (val.maxPrice < val.minPrice) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Maximum price must be greater than or equal to minimum price.",
        });
      }
    } else if (typeof val.price !== "number") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Price is required for fixed pricing.",
      });
    }
  });

export type PoojaSortOption = "price_asc" | "price_desc" | "name_asc" | "name_desc";

export function getPoojaSortPrice(service: Pick<PoojaService, "price" | "minPrice" | "priceType">): number {
  if (service.priceType === "range" && typeof service.minPrice === "number") {
    return service.minPrice;
  }
  return Number(service.price) || 0;
}

export function formatPoojaPrice(
  service: Pick<PoojaService, "price" | "minPrice" | "maxPrice" | "priceType">
): string {
  if (
    service.priceType === "range" &&
    typeof service.minPrice === "number" &&
    typeof service.maxPrice === "number"
  ) {
    return `${formatINR(service.minPrice)} – ${formatINR(service.maxPrice)}`;
  }
  return formatINR(getPoojaSortPrice(service));
}

export function sortPoojaServices(
  services: PoojaService[],
  sortBy: PoojaSortOption = "price_asc"
): PoojaService[] {
  // Stable sort using displayOrder + name + id as deterministic tie-breakers
  return [...services].sort((a, b) => {
    const priceA = getPoojaSortPrice(a);
    const priceB = getPoojaSortPrice(b);

    let cmp = 0;
    if (sortBy === "price_asc") {
      cmp = priceA - priceB;
    } else if (sortBy === "price_desc") {
      cmp = priceB - priceA;
    } else if (sortBy === "name_asc") {
      cmp = a.name.localeCompare(b.name, "en", { sensitivity: "base" });
    } else if (sortBy === "name_desc") {
      cmp = b.name.localeCompare(a.name, "en", { sensitivity: "base" });
    }

    if (cmp !== 0) return cmp;
    if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
    const nameTie = a.name.localeCompare(b.name, "en", { sensitivity: "base" });
    if (nameTie !== 0) return nameTie;
    return a.id.localeCompare(b.id);
  });
}

export function slugifyPoojaName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

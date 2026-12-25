import { detectCountry } from "@/lib/ai/places";
import type { Supplier, SupplierCategory, Industry } from "@/data/suppliers";
import { textInIndustry, type Industry as Sector } from "@/data/industries";
import { isCatalogueVerified, suplymateProfileScore } from "@/lib/sourced-facts";

/** Fields the directory card + client-side filters actually need. */
export type ListingSupplier = {
  id: string;
  name: string;
  industry: Industry;
  category?: SupplierCategory;
  location: string;
  country?: string;
  city?: string;
  products: string[];
  featuredProducts?: { id: string; name: string; image?: string }[];
  moq: string;
  reliabilityScore: number;
  score?: number;
  logoUrl?: string;
  imageUrl?: string;
  supplierImages?: string[];
  verified?: boolean;
  businessType?: string;
  yearsInBusiness?: number;
  employees?: string;
  googleRating?: number;
  googleReviews?: number;
  rating?: number;
  reviewCount?: number;
  verificationStatus?: Supplier["verificationStatus"];
  /** Completeness of public listing fields. Not a delivery or quality score. */
  profileScore?: number;
  /** Lowercased description tokens not already present on the card fields. */
  searchExtra?: string;
};

function fieldHaystack(s: Pick<ListingSupplier, "name" | "industry" | "location" | "products" | "featuredProducts"> & {
  category?: string;
  country?: string;
  city?: string;
}): string {
  return [
    s.name,
    s.category,
    s.industry,
    s.location,
    s.country,
    s.city,
    ...(s.products ?? []),
    ...(s.featuredProducts ?? []).map((p) => p.name),
  ]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(" ")
    .toLowerCase();
}

/**
 * Sector membership by what the supplier makes (name + product names), not by
 * its directory category: "Machinery" and "Hardware Components" both live under
 * Industrial Parts, and no imported category exists for Biomedical. Description
 * text is excluded — words like "equipment" appear in almost every profile.
 */
export function supplierInIndustry(
  s: Pick<ListingSupplier, "name" | "products" | "featuredProducts">,
  industry: Sector,
): boolean {
  const text = [s.name, ...(s.products ?? []), ...(s.featuredProducts ?? []).map((p) => p.name)].join(" | ");
  return textInIndustry(text, industry);
}

function extraSearchText(s: Supplier, already: string): string {
  const seen = new Set(already.split(/\s+/).filter(Boolean));
  const extra = (s.description ?? "")
    .toLowerCase()
    .split(/[^a-z0-9]+/i)
    .filter((w) => w.length > 3 && !seen.has(w));
  return [...new Set(extra)].join(" ");
}

/**
 * Drop profile-only weight (long descriptions, cert scans, galleries, contact)
 * before the suppliers page serializes the directory into the RSC payload.
 * Search still matches name, category, location, products and description. Catalogue ids are unchanged.
 */
export function toListingSupplier(s: Supplier): ListingSupplier {
  const featuredProducts = (s.featuredProducts ?? []).slice(0, 3);
  const products = (s.products ?? []).slice(0, Math.max(0, 3 - featuredProducts.length));
  const listing: ListingSupplier = {
    id: s.id,
    name: s.name,
    industry: s.industry,
    category: s.category,
    location: s.location,
    country: s.country,
    city: s.city,
    products,
    featuredProducts: featuredProducts.length ? featuredProducts : undefined,
    moq: s.moq,
    reliabilityScore: s.reliabilityScore,
    score: s.score,
    logoUrl: s.logoUrl,
    imageUrl: s.imageUrl,
    verified: isCatalogueVerified(s),
    verificationStatus: s.verificationStatus,
    profileScore: suplymateProfileScore(s),
    businessType: s.businessType,
    yearsInBusiness: s.yearsInBusiness,
    employees: s.employees,
    googleRating: s.googleRating,
    googleReviews: s.googleReviews,
    rating: s.rating,
    reviewCount: s.reviewCount,
  };
  // Banner already has imageUrl; don't ship a second gallery URL for every mill.
  if (!listing.imageUrl) {
    const images = (s.supplierImages ?? []).filter(Boolean).slice(0, 1);
    if (images.length) listing.supplierImages = images;
  }
  const extra = extraSearchText(s, fieldHaystack(listing));
  if (extra) listing.searchExtra = extra;
  return listing;
}

const SEARCH_FILLER = new Set(["i", "need", "a", "an", "find", "en", "au", "in", "from", "for", "the", "and", "of", "near", "supplier", "suppliers", "manufacturer", "manufacturers"]);

export function listingSupplierMatches(s: ListingSupplier, query: string): boolean {
  const needle = query.toLowerCase().trim();
  if (!needle) return true;
  if (s.name.toLowerCase().includes(needle)) return true;
  const hay = `${fieldHaystack(s)} ${s.searchExtra ?? ""}`;
  const compact = needle.replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  const words = compact.split(" ").filter((w) => w && !SEARCH_FILLER.has(w));

  // "steel india", "Stahl in Deutschland": the place filters by country, so
  // "india" cannot match Indiana or a company that only exports there.
  const country = words.length > 1 ? detectCountry(query) : null;
  if (country && s.country) {
    return s.country === country && words.filter((w) => !detectCountry(w)).every((w) => hay.includes(w));
  }

  if (hay.includes(needle) || (compact.length > 0 && hay.includes(compact))) return true;
  return words.length > 0 && words.every((w) => hay.includes(w));
}

import { getSuppliersFromDb } from "@/lib/data-service";
import { publicSupplierStats } from "@/lib/sourced-facts";
import { toListingSupplier, type ListingSupplier } from "@/lib/supplier-listing";

export type HomeSupplierLogo = { id: string; name: string; country: string; logoUrl: string };
export type HomeSupplierShowcase = HomeSupplierLogo & { location: string; imageUrl: string };

export type HomeV2Data = {
  supplierCount: number;
  countryCount: number;
  logos: HomeSupplierLogo[];
  showcase: HomeSupplierShowcase[];
};

const MARQUEE_LOGOS = 18;
const SHOWCASE_SLIDES = 4;

function countryOf(s: ListingSupplier): string {
  return s.country ?? s.location.split(",").pop()!.trim();
}

/** Repo-hosted media only, so `next/image` never meets an unlisted host. */
function isLocal(url: string | undefined): url is string {
  return Boolean(url && url.startsWith("/"));
}

/**
 * Homepage supplier facts, computed from the same listing the Suppliers page
 * renders, via `publicSupplierStats`, so the totals on both pages agree.
 */
export async function getHomeV2Data(): Promise<HomeV2Data> {
  const all = await getSuppliersFromDb();
  const stats = publicSupplierStats(all);
  const suppliers = all.map(toListingSupplier);
  const withLogo = suppliers.filter((s) => isLocal(s.logoUrl));

  const logos = withLogo.slice(0, MARQUEE_LOGOS).map((s) => ({
    id: s.id,
    name: s.name,
    country: countryOf(s),
    logoUrl: s.logoUrl!,
  }));

  const showcase = withLogo
    .filter((s) => s.verified && isLocal(s.imageUrl))
    .slice(0, SHOWCASE_SLIDES)
    .map((s) => ({
      id: s.id,
      name: s.name,
      country: countryOf(s),
      location: s.location,
      logoUrl: s.logoUrl!,
      imageUrl: s.imageUrl!,
    }));

  return {
    supplierCount: stats.supplierCount,
    countryCount: stats.countryCount,
    logos,
    showcase,
  };
}

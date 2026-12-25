import type { Supplier } from "@/data/suppliers";
import { getSuppliersFromDb } from "@/lib/data-service";
import { resolveSupplierContact, type SupplierContact } from "@/lib/supplier-contact";
import { toListingSupplier } from "@/lib/supplier-listing";

export type FinderCert = { name: string; imageUrl?: string };
export type FinderSupplier = {
  id: string;
  name: string;
  location: string;
  logoUrl: string;
  imageUrl: string;
  verified: boolean;
  products: string[];
  certs: FinderCert[];
  /** Only on the free example. */
  contact?: SupplierContact;
};
export type FinderCategory = { name: string; count: number; suppliers: FinderSupplier[] };

/** The one supplier whose contact details every visitor may see, as a sample of the paid feature. */
export const FREE_EXAMPLE_ID = "neway-valve-suzhou-co-ltd-cn";

/** Used where the main photo is a banner with an English slogan printed on it. */
const PLAIN_PHOTO: Record<string, string> = {
  "neway-valve-suzhou-co-ltd-cn": "/images/products/industrial/neway-valve/gate-valves.jpg",
  "zhejiang-zhiju-pipeline-industry-co-ltd-cn": "/images/products/industrial/zhejiang-zhiju-pipeline/slip-on-flange.jpg",
};

const PER_CATEGORY = 3;
const MAX_CERTS = 5;
const MAX_CERT_NAME = 48;

const compact = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, "");

/** A few imported records carry one company's id and contact but another's name. */
function idMatchesName(s: Supplier): boolean {
  return compact(s.name).startsWith(compact(s.id.split("-")[0]));
}

/** "AE, United Arab Emirates" -> "United Arab Emirates", and no site lists in brackets. */
function shortLocation(location: string): string {
  return withoutBrackets(location).replace(/^[A-Z]{2},\s*/, "");
}

const withoutBrackets = (v: string) => v.replace(/\s*\([^)]*\)/g, "").trim();

/** Plainly named certificates only: no "claimed" or "as stated by" entries. */
export function finderCerts(s: Supplier): FinderCert[] {
  const seen = new Set<string>();
  const certs: FinderCert[] = [];
  for (const cert of s.certificationsDetailed ?? []) {
    const name = cert.name?.trim();
    if (!name || name.length > MAX_CERT_NAME || /claimed|stated|cited|listed on|about-us/i.test(name)) continue;
    if (seen.has(compact(name))) continue;
    seen.add(compact(name));
    const imageUrl = cert.imageUrl?.startsWith("/") ? cert.imageUrl : undefined;
    certs.push(imageUrl ? { name, imageUrl } : { name });
  }
  return certs.slice(0, MAX_CERTS);
}

/**
 * Real suppliers for the homepage finder. Contact values are a paid feature, so
 * they only rank here; the page receives them for FREE_EXAMPLE_ID alone.
 */
export function buildFinderData(all: Supplier[]): FinderCategory[] {
  const groups = new Map<string, Supplier[]>();
  for (const s of all) {
    if (s.category) groups.set(s.category, [...(groups.get(s.category) ?? []), s]);
  }
  return [...groups.entries()]
    .map(([name, group]) => ({
      name,
      count: group.length,
      suppliers: group
        .filter((s) => s.logoUrl?.startsWith("/") && s.imageUrl?.startsWith("/") && idMatchesName(s))
        .map((s) => {
          const contact = resolveSupplierContact(s);
          const certs = finderCerts(s);
          const reach = [contact.phone, contact.email, contact.website].filter(Boolean).length;
          return { s, certs, reach };
        })
        .filter(({ certs, reach }) => certs.length > 0 && reach > 0)
        .sort((a, b) => b.reach - a.reach || b.certs.length - a.certs.length || a.s.id.localeCompare(b.s.id))
        .slice(0, PER_CATEGORY)
        .map(({ s, certs }) => {
          const listing = toListingSupplier(s);
          return {
            id: s.id,
            name: s.name,
            location: shortLocation(s.location),
            logoUrl: s.logoUrl!,
            imageUrl: PLAIN_PHOTO[s.id] ?? s.imageUrl!,
            verified: Boolean(listing.verified),
            products: [...(listing.featuredProducts ?? []).map((p) => p.name), ...listing.products]
              .map(withoutBrackets)
              .slice(0, 2),
            certs,
            ...(s.id === FREE_EXAMPLE_ID ? { contact: resolveSupplierContact(s) } : {}),
          };
        }),
    }))
    .filter((c) => c.suppliers.length > 0)
    .sort((a, b) => b.count - a.count);
}

export async function getSupplierFinderData(): Promise<FinderCategory[]> {
  return buildFinderData(await getSuppliersFromDb());
}

import { cache } from "react";
import { prisma } from "@/lib/prisma";
import { readAllSupplierRows, readSupplierRow } from "@/lib/supplier-rows";
import { mapSupplier, mapProduct, mapMaterial } from "@/lib/db-mappers";
import { products as staticProducts, type Product } from "@/data/products";
import { materials as staticMaterials } from "@/data/materials";
import { isCatalogMaterial } from "@/data/material-catalog";
import {
  listApprovedScrapedProducts,
  scrapedToProduct,
} from "@/lib/scraped-products-store";
import { verifiedSuppliers } from "@/data/verified-suppliers";
import { outscraperSuppliers } from "@/data/outscraper-suppliers";
import { suppliers as legacySuppliers, type Supplier } from "@/data/suppliers";
import { supplierHasUsableCardImage } from "@/lib/image-fallback";
import {
  getPackProduct,
  getPackSupplier,
  mergePackSuppliers,
  overlayPackSupplier,
} from "@/data/pack-catalog";
import { withOwnProducts } from "@/data/supplier-own-products";

// A supplier "has an image" if it carries a primary photo or any gallery image.
// Image-bearing suppliers are surfaced first so empty/untrustworthy cards never
// lead the directory.
export function preferOwnerContent(curated: Supplier, owner: Supplier): Supplier {
  const ownerImages = owner.supplierImages ?? [];
  return {
    ...curated,
    logoUrl: owner.logoUrl || curated.logoUrl,
    imageUrl: owner.imageUrl || curated.imageUrl,
    description: owner.description || curated.description,
    supplierImages: ownerImages.length
      ? [...new Set([...ownerImages, ...(curated.supplierImages ?? [])])]
      : curated.supplierImages,
  };
}

function supplierHasImage(s: Supplier): boolean {
  return supplierHasUsableCardImage(s);
}

// Public directory ordering: image-bearing first, then by Suplymate score
// (falling back to reliabilityScore), then alphabetically. Used so the server
// and the client agree on ordering.
export function compareForDirectory(a: Supplier, b: Supplier): number {
  const img = Number(supplierHasImage(b)) - Number(supplierHasImage(a));
  if (img) return img;
  const score = (b.score ?? b.reliabilityScore ?? 0) - (a.score ?? a.reliabilityScore ?? 0);
  if (score) return score;
  return a.name.localeCompare(b.name);
}

// Prefer the real Outscraper dataset (public Google Maps data); fall back to the
// generated directory only if it's somehow empty. The curated media packs
// (phase-1 mills + daily expansions, all with local factory photos / logos /
// certificate scans) are overlaid on top: matching ids get the pack media,
// pack-only mills are appended. Suppliers that only carry the default product
// list of their category get the products read on their own website.
const directoryFallback = mergePackSuppliers(
  outscraperSuppliers.length > 0 ? outscraperSuppliers : verifiedSuppliers
).map(withOwnProducts);

// Every supplier known to the deterministic (DB-less) fallback path. The union
// powers profile lookups and static params so links resolve whether the slug
// comes from the live directory, the generated verified set, or the legacy seed.
let fallbackById: Map<string, Supplier> | null = null;

function fallbackCatalogue(): Map<string, Supplier> {
  if (!fallbackById) {
    fallbackById = new Map();
    for (const s of [...directoryFallback, ...verifiedSuppliers, ...legacySuppliers]) {
      if (!fallbackById.has(s.id)) fallbackById.set(s.id, s);
    }
  }
  return fallbackById;
}

function allFallbackSuppliers(): Supplier[] {
  return [...fallbackCatalogue().values()];
}

export function getFallbackSupplierIds(): string[] {
  return allFallbackSuppliers().map((s) => s.id);
}

let fallbackNames: Map<string, string> | null = null;

/** id → display name for every supplier that has a static profile page. */
export function getFallbackSupplierNames(): Map<string, string> {
  fallbackNames ??= new Map(allFallbackSuppliers().map((s) => [s.id, s.name]));
  return fallbackNames;
}

/**
 * Public visibility gate for the supplier moderation system.
 *
 * Suppliers collected via CSV import / the website scraper carry an explicit
 * `verificationStatus` and must be admin-approved ("verified") before they are
 * exposed publicly. Legacy/seed directory suppliers have NO verificationStatus
 * (undefined) and remain visible — so this is additive and non-breaking.
 *
 * Rule: hide ONLY records whose status is explicitly a non-verified moderation
 * state (pending / rejected / needs_info).
 */
function isPubliclyVisible(s: Supplier): boolean {
  const status = s.verificationStatus;
  return !status || status === "verified";
}

/**
 * "pending" is the import default, not a decision. A supplier that is already
 * in the curated catalogue stays public with its curated content while its DB
 * row waits for review; rejected / needs_info rows keep their state and stay
 * hidden. The directory and the profile page both resolve rows through here,
 * so a listed supplier always has a working profile.
 */
function publicRow(row: Supplier): Supplier {
  if (row.verificationStatus !== "pending") return row;
  return fallbackCatalogue().get(row.id) ?? row;
}

/** Built-in directory minus the suppliers an admin has taken down. */
function fallbackDirectory(statuses: { id: string; verificationStatus: string | null }[]): Supplier[] {
  const hidden = new Set(
    statuses
      .filter((r) => r.verificationStatus === "rejected" || r.verificationStatus === "needs_info")
      .map((r) => r.id),
  );
  return directoryFallback.filter((s) => !hidden.has(s.id)).sort(compareForDirectory);
}

/**
 * Short-lived in-memory cache for the whole-table catalogue reads below.
 *
 * `getSuppliersFromDb` / `getProductsFromDb` pull EVERY row (hundreds of
 * suppliers with descriptions and photo galleries) and were re-executed on
 * every homepage render, every directory render and every AI request. The
 * catalogue changes rarely (admin approvals / imports), so serving a copy that
 * is at most `CATALOG_TTL_MS` old is indistinguishable to visitors while
 * removing a full-table scan + JSON mapping from the hot path. Concurrent
 * callers share one in-flight promise. Per process — on serverless each warm
 * instance keeps its own copy; a cold start simply refetches.
 */
const CATALOG_TTL_MS = 60_000;

type MemoEntry = { value: Promise<unknown>; expiresAt: number };
const catalogMemo = new Map<string, MemoEntry>();

function memoize<T>(key: string, load: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const hit = catalogMemo.get(key);
  if (hit && hit.expiresAt > now) return hit.value as Promise<T>;
  const value = load();
  catalogMemo.set(key, { value, expiresAt: now + CATALOG_TTL_MS });
  // Never pin a rejected promise (the loaders below swallow errors, but be safe).
  value.catch(() => {
    if (catalogMemo.get(key)?.value === value) catalogMemo.delete(key);
  });
  return value;
}

/** Drop the catalogue cache (tests / after admin mutations). */
export function invalidateCatalogCache(): void {
  catalogMemo.clear();
}

async function loadSuppliers(): Promise<Supplier[]> {
  try {
    const rows = await readAllSupplierRows();
    // Fall back to the verified directory if the DB hasn't been imported yet
    // (or only has the legacy seed rows).
    if (rows.length < 50) return fallbackDirectory(rows);
    // Never surface pending/rejected/needs_info imports on public surfaces.
    // Pack mills missing from the DB (not yet seeded) are appended; DB rows
    // that lack local media receive the pack photos. Rows an admin has
    // moderated away keep their DB state — the pack never re-adds them.
    // Built-in suppliers without a DB row stay listed: their profile pages and
    // sitemap entries exist either way.
    const inDb = new Set(rows.map((row) => row.id));
    const builtIn = directoryFallback.filter((s) => !inDb.has(s.id));
    return mergePackSuppliers([...rows.map((row) => withOwnProducts(publicRow(mapSupplier(row)))), ...builtIn])
      .filter(isPubliclyVisible)
      .sort(compareForDirectory);
  } catch {
    // The full read can fail while small ones still work, so still honour
    // takedowns; with no database at all, nothing is hidden.
    const hidden = await prisma.supplier
      .findMany({
        where: { verificationStatus: { in: ["rejected", "needs_info"] } },
        select: { id: true, verificationStatus: true },
      })
      .catch(() => []);
    return fallbackDirectory(hidden);
  }
}

export async function getSuppliersFromDb(): Promise<Supplier[]> {
  // Callers historically received a fresh array (and some sort it in place),
  // so hand out a shallow copy of the cached list.
  return [...(await memoize("suppliers", loadSuppliers))];
}

// Look up a single supplier by id (the id IS the slug, e.g.
// "rotterdam-steel-works"). Tries the DB first, then falls back to the
// deterministic dataset — so profile pages render with NO database.
//
// Wrapped in React `cache` so `generateMetadata` and the page component of the
// supplier profile share ONE lookup per request instead of two DB round-trips.
export const getSupplierById = cache(
  async (id: string): Promise<Supplier | null> => {
    const slug = (id ?? "").trim().toLowerCase();
    if (!slug) return null;
    try {
      const row = await readSupplierRow(slug);
      if (row) {
        const mapped = withOwnProducts(publicRow(mapSupplier(row)));
        // Unreviewed or rejected imports must not be reachable by slug.
        if (!isPubliclyVisible(mapped)) return null;
        const pack = getPackSupplier(mapped.id);
        if (!pack) return mapped;
        const curated = overlayPackSupplier(mapped, pack);
        // A claimed profile is managed by its owner: their own photos and copy win.
        return row.claimedByUserId ? preferOwnerContent(curated, mapped) : curated;
      }
    } catch {
      // ignore — fall through to the deterministic dataset
    }
    return fallbackCatalogue().get(slug) ?? null;
  },
);

// Alias: slugs and ids are the same thing in this data model.
export async function getSupplierBySlug(slug: string): Promise<Supplier | null> {
  return getSupplierById(slug);
}

async function loadBaseProducts(): Promise<Product[]> {
  try {
    const rows = await prisma.product.findMany({ orderBy: { name: "asc" } });
    if (rows.length === 0) return staticProducts;
    return rows.map(mapProduct);
  } catch {
    return staticProducts;
  }
}

function getBaseProducts(): Promise<Product[]> {
  return memoize("products:base", loadBaseProducts);
}

async function loadProducts(): Promise<Product[]> {
  const base = await getBaseProducts();
  try {
    const approved = await listApprovedScrapedProducts();
    const ids = new Set(base.map((p) => p.id));
    const extra = approved.map(scrapedToProduct).filter((p) => !ids.has(p.id));
    return [...base, ...extra];
  } catch {
    return base;
  }
}

// Public catalogue = base products + ADMIN-APPROVED scraped products.
// Pending/rejected scraped products are never returned here.
export async function getProductsFromDb(): Promise<Product[]> {
  return [...(await memoize("products:public", loadProducts))];
}

// Resolve a single catalogue product by id for the detail page: base products
// first, then approved scraped products. Returns null for unknown/unapproved.
export async function getProductByIdAsync(id: string): Promise<Product | null> {
  const slug = (id ?? "").trim();
  if (!slug) return null;
  const base = await getBaseProducts();
  const hit = base.find((p) => p.id === slug);
  if (hit) return hit;
  try {
    const approved = await listApprovedScrapedProducts();
    const sp = approved.find((p) => p.id === slug);
    if (sp) return scrapedToProduct(sp);
  } catch {
    // ignore
  }
  // Curated pack products resolve even when the DB holds other scraped rows
  // but has not been seeded with the packs yet (see scripts/seed-pack-media.ts).
  const pack = getPackProduct(slug);
  if (pack && pack.status === "approved") return scrapedToProduct(pack);
  return null;
}

// Only catalog materials are ever surfaced (see src/data/material-catalog.ts).
export async function getMaterialsFromDb() {
  try {
    const rows = await prisma.material.findMany({ orderBy: { name: "asc" } });
    if (rows.length === 0) return staticMaterials;
    return rows.filter((r) => isCatalogMaterial(r.id)).map(mapMaterial);
  } catch {
    return staticMaterials;
  }
}

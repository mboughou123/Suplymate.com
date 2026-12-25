// Directory cards show a small copy of a supplier's photo when there is one
// (built by `npm run images:cards`). Server only: the list stays out of the
// browser bundle.
import type { ListingSupplier } from "@/lib/supplier-listing";
import resized from "@/data/card-photos.json";

const RESIZED = new Set<string>(resized);

export function cardPhotoUrl<T extends string | undefined>(url: T): T | string {
  if (!url || !RESIZED.has(url)) return url;
  return url.replace(/^\/images\//, "/images/cards/").replace(/\.\w+$/, ".webp");
}

export function withCardPhoto(supplier: ListingSupplier): ListingSupplier {
  return {
    ...supplier,
    imageUrl: cardPhotoUrl(supplier.imageUrl),
    ...(supplier.supplierImages ? { supplierImages: supplier.supplierImages.map((url) => cardPhotoUrl(url)) } : {}),
  };
}

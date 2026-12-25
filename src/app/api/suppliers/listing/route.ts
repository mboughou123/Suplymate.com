import { NextResponse } from "next/server";
import { getSuppliersFromDb } from "@/lib/data-service";
import { getPublishedProviderLogos, getPublishedProviderPhotos } from "@/lib/media-store";
import { withCardPhoto } from "@/lib/card-photo";
import { toListingSupplier } from "@/lib/supplier-listing";

// Same slim listing the Suppliers page renders, so the homepage directory
// shows identical results and counts without inlining it into the HTML.
export const revalidate = 3600;

export async function GET() {
  const [suppliers, providerLogos, providerPhotos] = await Promise.all([
    getSuppliersFromDb(),
    getPublishedProviderLogos(),
    getPublishedProviderPhotos(),
  ]);
  return NextResponse.json({
    suppliers: suppliers.map(toListingSupplier).map(withCardPhoto),
    providerLogos,
    providerPhotos,
  });
}

import { NextResponse } from "next/server";
import sharp from "sharp";
import { fetchRemoteImage, RASTER_MIME } from "@/lib/media-fetch";
import { CARD_WIDTH, CARD_WIDTH_QUERY, fullSizeCandidates, verifyProxiedImage } from "@/lib/remote-product-image";

export const runtime = "nodejs";

/** The card-size copy, or null when the original is already smaller or cannot be read. */
async function cardSize(original: Buffer): Promise<Buffer | null> {
  try {
    const small = await sharp(original).rotate().resize({ width: CARD_WIDTH, withoutEnlargement: true }).webp({ quality: 70 }).toBuffer();
    return small.length < original.length ? small : null;
  } catch {
    return null;
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ sig: string; encoded: string }> },
) {
  const { sig, encoded } = await params;
  const url = verifyProxiedImage(sig, encoded);
  if (!url) return new NextResponse("Not found", { status: 404 });

  for (const candidate of fullSizeCandidates(url)) {
    const result = await fetchRemoteImage(candidate);
    if (!result.ok || !RASTER_MIME.has(result.contentType)) continue;
    const small = new URL(request.url).search === `?${CARD_WIDTH_QUERY}` ? await cardSize(result.buffer) : null;
    return new NextResponse(new Uint8Array(small ?? result.buffer), {
      headers: {
        "Content-Type": small ? "image/webp" : result.contentType,
        "Cache-Control": "public, max-age=2592000, s-maxage=2592000, stale-while-revalidate=604800",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  return new NextResponse("Image unavailable", {
    status: 404,
    headers: { "Cache-Control": "public, s-maxage=3600" },
  });
}

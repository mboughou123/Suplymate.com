"use client";

import { useState } from "react";
import Image from "next/image";
import { isGoogleMapsImageUrl } from "@/lib/image-fallback";
import { LOGO_IMAGE_CLASS, LOGO_INITIALS_CLASS, LOGO_MONO_CLASS, LOGO_NAME_CLASS, LOGO_TILE_CLASS, fitLogoName, logoNeedsMono } from "@/lib/logo-tile";

// Kept in sync with `images.remotePatterns` in next.config.ts.
// Do not send Google Maps / googleusercontent URLs through next/image.
const OPTIMIZED_HOST = /(\.public\.blob\.vercel-storage\.com)$/i;

function canOptimize(src: string): boolean {
  if (src.startsWith("/") && !src.toLowerCase().endsWith(".svg")) return true;
  try {
    const url = new URL(src);
    return url.protocol === "https:" && OPTIMIZED_HOST.test(url.hostname);
  } catch {
    return false;
  }
}

type SupplierLogoProps = {
  /** Real logo image (DB/CDN); may be empty. */
  logoUrl?: string | null;
  /** Short mark for tiny tiles (see `compact`). */
  initials: string;
  /** Tile too small for a readable name and shown next to it: use the initials. */
  compact?: boolean;
  /** Kept so existing call sites compile. Initials sit on the white tile. */
  gradient?: string;
  name: string;
  className?: string;
};

/**
 * Square logo on a white tile. A real logo is contained with padding; a missing
 * logo shows the company name in small type on the same white tile.
 */
export default function SupplierLogo({
  logoUrl,
  initials,
  gradient: _gradient,
  name,
  compact = false,
  className = "h-16 w-16 rounded-2xl text-base ring-4 ring-white shadow-glow",
}: SupplierLogoProps) {
  void _gradient;
  const [failed, setFailed] = useState(false);
  const usableLogo = logoUrl && !isGoogleMapsImageUrl(logoUrl) ? logoUrl : null;
  const showImage = Boolean(usableLogo) && !failed;
  const label = fitLogoName(name);
  const paintDark = logoNeedsMono(usableLogo);
  return (
    <div
      className={`relative ${LOGO_TILE_CLASS} ${LOGO_INITIALS_CLASS} ${className}`}
      data-logo-tile="white"
      data-logo-mono={paintDark ? "true" : "false"}
    >
      {showImage ? (
        canOptimize(usableLogo as string) ? (
          <Image
            src={usableLogo as string}
            alt={`${name} logo`}
            fill
            sizes="64px"
            className={`${LOGO_IMAGE_CLASS} ${paintDark ? LOGO_MONO_CLASS : ""}`}
            onError={() => setFailed(true)}
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={usableLogo as string}
            alt={`${name} logo`}
            loading="lazy"
            decoding="async"
            className={`${LOGO_IMAGE_CLASS} ${paintDark ? LOGO_MONO_CLASS : ""}`}
            onError={() => setFailed(true)}
          />
        )
      ) : compact ? (
        initials
      ) : (
        // Sized against the tile, so the name fits whatever size the tile is.
        <span className="flex h-full w-full items-center [container-type:inline-size]" title={name}>
          <span className={LOGO_NAME_CLASS} style={{ fontSize: `${label.size * 1.2}cqw`, letterSpacing: 0 }}>
            {label.text}
          </span>
        </span>
      )}
    </div>
  );
}

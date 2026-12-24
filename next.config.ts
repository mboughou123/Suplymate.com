import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { IMAGE_DEVICE_SIZES, IMAGE_INLINE_SIZES } from "./src/lib/image-sizes";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // The sitemap used to be served per locale; it now lives at the root.
  async redirects() {
    return [
      { source: "/:locale([a-z]{2})/sitemap.xml", destination: "/sitemap.xml", permanent: true },
    ];
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  images: {
    // Vercel bills every optimized variant; local stills are pre-shrunk to
    // ≤1600px instead, so serve files as-is.
    unoptimized: true,
    // Only allow hosts we will actually send through next/image.
    // Google Maps / googleusercontent URLs 403 and 502 `/_next/image` on
    // prod — cards prefer local stills or branded fallbacks instead.
    remotePatterns: [
      // Uploaded media (Vercel Blob)
      { protocol: "https", hostname: "**.public.blob.vercel-storage.com" },
    ],
    // Remote photos change rarely — cache optimized variants for 31 days.
    minimumCacheTTL: 2678400,
    // AVIF encodes of the 1–4 MB mill stills stalled `/_next/image` on phones.
    // WebP is the format those cards actually need.
    formats: ["image/webp"],
    // Drop 2048/3840 srcset entries — listing cards never need 4K, and those
    // URLs were a large share of the 1.3MB /en/suppliers HTML on phones.
    deviceSizes: [...IMAGE_DEVICE_SIZES],
    imageSizes: [...IMAGE_INLINE_SIZES],
  },
};

export default withNextIntl(nextConfig);

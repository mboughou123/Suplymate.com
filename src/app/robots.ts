import type { MetadataRoute } from "next";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://suplymate.com"
).replace(/\/$/, "");

/** Account areas: signed-in only, so there is nothing for a crawler to index. */
const PRIVATE_PATHS = [
  "/admin",
  "/dashboard",
  "/settings",
  "/messages",
  "/rfqs",
  "/supplier-dashboard",
  "/onboarding",
  "/notifications",
  "/purchase-orders",
  "/saved",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", ...PRIVATE_PATHS.flatMap((p) => [`/*${p}$`, `/*${p}/`])],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

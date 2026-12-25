import type { MetadataRoute } from "next";
import { getFallbackSupplierIds } from "@/lib/data-service";
import { locales } from "@/i18n/routing";
import { LOGISTICS_PROVIDERS } from "@/data/logistics-providers";
import { BLOG_POSTS } from "@/data/blog";
import { approvedPackProducts } from "@/data/pack-catalog";
import { isNavigationTitle } from "@/lib/catalog-junk";
import { listApprovedScrapedProducts } from "@/lib/scraped-products-store";

// Product rows come from the database; once a day is enough for crawlers.
export const revalidate = 86400;

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://suplymate.com"
).replace(/\/$/, "");

export const STATIC_PATHS = [
  "",
  "/suppliers",
  "/products",
  "/materials",
  "/ai-assistant",
  "/pricing",
  "/about",
  "/careers",
  "/early-access",
  "/contact",
  "/faq",
  "/help",
  "/login",
  "/signup",
  "/privacy",
  "/terms",
  "/cookies",
  "/supplier-verification-policy",
  "/review-policy",
  "/image-removal-policy",
  "/refund-and-protection-policy",
];

/** Published products that name a supplier; the pages are English-only. */
async function productIds(): Promise<string[]> {
  const scraped = await listApprovedScrapedProducts().catch(() => []);
  const listed = [...approvedPackProducts(), ...scraped].filter((p) => p.supplierId && !isNavigationTitle(p.name));
  return [...new Set(listed.map((p) => p.id))];
}

function localeUrl(locale: string, path: string): string {
  const suffix = path === "" ? "" : path;
  return `${SITE_URL}/${locale}${suffix}`;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = locales.flatMap((locale) =>
    STATIC_PATHS.map((path) => ({
      url: localeUrl(locale, path),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: path === "" ? 1 : 0.7,
    }))
  );

  const supplierRoutes: MetadataRoute.Sitemap = locales.flatMap((locale) =>
    getFallbackSupplierIds().map((slug) => ({
      url: localeUrl(locale, `/supplier/${slug}`),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }))
  );

  const logisticsRoutes: MetadataRoute.Sitemap = locales.flatMap((locale) =>
    LOGISTICS_PROVIDERS.map((p) => ({
      url: localeUrl(locale, `/logistics/${p.id}`),
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }))
  );

  // Articles and product pages are written in English only.
  const blogRoutes: MetadataRoute.Sitemap = [
    { url: localeUrl("en", "/blog"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    ...BLOG_POSTS.map((post) => ({
      url: localeUrl("en", `/blog/${post.slug}`),
      lastModified: new Date(post.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];

  const productRoutes: MetadataRoute.Sitemap = (await productIds()).map((id) => ({
    url: localeUrl("en", `/products/${encodeURIComponent(id)}`),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...supplierRoutes, ...logisticsRoutes, ...blogRoutes, ...productRoutes];
}

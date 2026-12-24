import { getLocale, getTranslations } from "next-intl/server";
import { MATERIAL_CATALOG } from "@/data/material-catalog";
import { countryCode } from "@/lib/ai/places";

/** Directory categories and their key in `catalog.category`. */
export const CATEGORY_KEYS: Record<string, string> = {
  "Cables & Electrical": "cables",
  "Steel & Metals": "steelMetals",
  "Tubes & Pipes": "tubes",
  Construction: "construction",
  "Industrial Parts": "parts",
  Packaging: "packaging",
};

/**
 * Names that come from supplier and material data, in the visitor's language.
 * Anything unknown is returned as stored. Server-only, so the browser never
 * renders a different spelling than the page it received.
 */
export async function getCatalogNames(forLocale?: string) {
  const locale = forLocale ?? (await getLocale());
  const t = await getTranslations({ locale, namespace: "catalog" });
  const regions = new Intl.DisplayNames([locale], { type: "region" });
  const name = (key: string, stored: string) => (t.has(key as never) ? t(key as never) : stored);

  const country = (stored: string) => {
    if (locale === "en") return stored;
    const code = countryCode(stored);
    return (code && regions.of(code)) || stored;
  };
  return {
    country,
    /** "Suzhou, China": the city stays as written, the country is translated. */
    location: (stored: string) => {
      const parts = stored.split(", ");
      return [...parts.slice(0, -1), country(parts[parts.length - 1])].join(locale === "ar" ? "، " : ", ");
    },
    category: (stored: string) => name(`category.${CATEGORY_KEYS[stored]}`, stored),
    industry: (id: string, stored: string) => name(`industry.${id}`, stored),
    material: (stored: string) => {
      const id = MATERIAL_CATALOG.find((m) => m.name === stored || m.id === stored)?.id;
      return id ? name(`material.${id}`, stored) : stored;
    },
  };
}

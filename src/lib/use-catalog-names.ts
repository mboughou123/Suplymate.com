"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { countryCode } from "@/lib/ai/places";
import { CATEGORY_KEYS } from "@/lib/category-keys";

/**
 * Category and country names in the visitor's language, for lists the browser
 * loads itself. Pages rendered on the server use `getCatalogNames`.
 */
export function useCatalogNames() {
  const locale = useLocale();
  const t = useTranslations("catalog.category");
  return useMemo(() => {
    const regions = new Intl.DisplayNames([locale], { type: "region" });
    const country = (stored: string) => {
      const code = locale === "en" ? null : countryCode(stored);
      return (code && regions.of(code)) || stored;
    };
    return {
      country,
      category: (stored: string) => (CATEGORY_KEYS[stored] ? t(CATEGORY_KEYS[stored] as never) : stored),
      /** "City, Country": the city stays as listed. */
      location: (stored: string) => {
        const at = stored.lastIndexOf(", ");
        if (at < 0) return country(stored);
        return stored.slice(0, at) + (locale === "ar" ? "، " : ", ") + country(stored.slice(at + 2));
      },
    };
  }, [locale, t]);
}

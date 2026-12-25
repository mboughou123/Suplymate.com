import { locales, type Locale } from "@/i18n/routing";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://suplymate.com"
).replace(/\/$/, "");

/** Build locale-prefixed absolute URL for SEO alternates. */
export function localeAbsoluteUrl(locale: string, pathname = ""): string {
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const suffix = path === "/" ? "" : path;
  return `${SITE_URL}/${locale}${suffix}`;
}

/** hreflang alternates for all supported locales. */
export function buildHreflangAlternates(pathname = ""): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of locales) {
    languages[locale] = localeAbsoluteUrl(locale, pathname);
  }
  languages["x-default"] = localeAbsoluteUrl("en", pathname);
  return languages;
}

/**
 * For pages whose text exists only in English (blog articles, product pages):
 * every locale URL names the English page as the main version, and no
 * translations are advertised.
 */
export function buildEnglishOnlyAlternates(pathname: string): { canonical: string } {
  return { canonical: localeAbsoluteUrl("en", pathname) };
}

/**
 * Every indexable page must set its own `alternates`. The layout deliberately
 * sets none: child pages inherit layout metadata, so a canonical there marks
 * the whole site as a copy of the homepage.
 */
export function buildPageAlternates(
  locale: Locale,
  pathname = "",
): { canonical: string; languages: Record<string, string> } {
  return {
    canonical: localeAbsoluteUrl(locale, pathname),
    languages: buildHreflangAlternates(pathname),
  };
}

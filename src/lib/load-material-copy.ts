import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import type { MaterialCopy } from "@/lib/material-copy";

/** Null for English, whose text is the catalogue itself. */
export async function loadMaterialCopy(locale: string): Promise<MaterialCopy | null> {
  if (!hasLocale(routing.locales, locale) || locale === routing.defaultLocale) return null;
  return (await import(`../../messages/materials/${locale}.json`)).default as MaterialCopy;
}

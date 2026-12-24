import { routing } from "./routing";

export type Messages = Record<string, unknown>;

/** Fill any key missing from a locale with the English copy so new UI never
 * renders raw key paths while translations catch up. */
function withEnglishFallback(base: Messages, locale: Messages): Messages {
  const out: Messages = { ...base };
  for (const [key, value] of Object.entries(locale)) {
    const baseValue = base[key];
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      baseValue &&
      typeof baseValue === "object" &&
      !Array.isArray(baseValue)
    ) {
      out[key] = withEnglishFallback(baseValue as Messages, value as Messages);
    } else {
      out[key] = value;
    }
  }
  return out;
}

/** All UI text for a locale, with English filling any gap. */
export async function loadMessages(locale: string): Promise<Messages> {
  const en = (await import("../../messages/en.json")).default as Messages;
  if (locale === routing.defaultLocale) return en;
  return withEnglishFallback(en, (await import(`../../messages/${locale}.json`)).default as Messages);
}

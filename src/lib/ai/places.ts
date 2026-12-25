// Recognises the country in a sourcing request, however it is typed: "india",
// "Inde", "indian suppliers", "Mumbai, India", "UAE" or a US state.

import { routing } from "@/i18n/routing";
import { fold, hasTerm } from "@/lib/ai/text-match";

const CODES =
  "US CA MX BR AR CL CO PE GB IE FR DE IT ES PT NL BE LU CH AT DK SE NO FI PL CZ SK HU RO BG GR UA LT LV EE SI HR RS TR RU MA DZ TN EG NG GH KE ZA CI SN AE SA QA OM BH KW JO IL IN PK BD LK CN TW HK JP KR VN TH ID MY SG PH AU NZ".split(" ");

const EXTRA: Record<string, string[]> = {
  US: ["usa", "u.s.", "u.s.a.", "america", "american"],
  GB: ["uk", "u.k.", "britain", "england", "scotland", "british"],
  AE: ["uae", "u.a.e.", "emirates", "emirati", "dubai", "abu dhabi", "sharjah"],
  SA: ["ksa", "saudi", "riyadh", "jeddah"],
  NL: ["holland", "dutch"],
  KR: ["korea", "korean"],
  TR: ["turkey", "turkish"],
  IN: ["indian", "mumbai", "delhi", "chennai", "gujarat"],
  CN: ["chinese", "shanghai", "shenzhen"],
  DE: ["german"],
  IT: ["italian"],
  ES: ["spanish"],
  FR: ["french"],
  JP: ["japanese"],
  MA: ["moroccan", "casablanca"],
  MX: ["mexican"],
};

const US_STATES =
  "alabama|alaska|arizona|arkansas|california|colorado|connecticut|delaware|florida|hawaii|idaho|illinois|indiana|iowa|kansas|kentucky|louisiana|maine|maryland|massachusetts|michigan|minnesota|mississippi|missouri|montana|nebraska|nevada|new hampshire|new jersey|new mexico|new york|north carolina|north dakota|ohio|oklahoma|oregon|pennsylvania|rhode island|south carolina|south dakota|tennessee|texas|utah|vermont|virginia|washington|west virginia|wisconsin|wyoming|san diego|los angeles|chicago|houston".split("|");

type Country = { code: string; name: string; terms: string[] };

let countries: Country[] | null = null;

function list(): Country[] {
  if (countries) return countries;
  const byLocale = routing.locales.map((l) => new Intl.DisplayNames([l], { type: "region" }));
  const english = new Intl.DisplayNames(["en"], { type: "region" });
  countries = CODES.map((code) => ({
    code,
    // The directory writes "Turkey"; newer ICU data says "Türkiye".
    name: code === "TR" ? "Turkey" : (english.of(code) ?? code),
    terms: Array.from(
      new Set([
        // Very short Latin names collide with ordinary words (Turkish "Fas" vs FAS terms).
        ...byLocale.map((d) => fold(d.of(code) ?? "")).filter((n) => (/^[a-z]/.test(n) ? n.length > 3 : n.length > 1)),
        ...(EXTRA[code] ?? []),
        ...(code === "US" ? US_STATES : []),
      ]),
    ),
  }));
  return countries;
}

/** ISO code of a country named as in the supplier directory. */
export function countryCode(name: string): string | null {
  return list().find((c) => c.name === name)?.code ?? null;
}

/** The country a text refers to, spelled as in the supplier directory. */
export function detectCountry(text: string): string | null {
  const folded = fold(text);
  let best: { name: string; length: number } | null = null;
  for (const country of list()) {
    for (const term of country.terms) {
      // Longest name wins: "new mexico" is not Mexico.
      if (term.length > (best?.length ?? 0) && hasTerm(folded, term)) best = { name: country.name, length: term.length };
    }
  }
  // "US" only in capitals, so "send us a quote" is not a destination.
  return best?.name ?? (/\bUS\b/.test(text) ? "United States" : null);
}

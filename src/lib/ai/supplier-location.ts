// Keeps Mate's statements about where a supplier is to what the listing says.
//
// Most listings store "City, Country". A language model likes to complete that
// to "City, State", and gets it wrong. This module tells the model when no
// state is stored, and corrects a reply that adds one anyway.

import { detectCountry } from "@/lib/ai/places";
import { fold, hasTerm, termSpans } from "@/lib/ai/text-match";

type Listed = { name: string; location?: string | null; country?: string | null };
type Region = { name: string; code: string | null; country: string };

const parse = (country: string, list: string): Region[] =>
  list.split("|").map((entry) => {
    const [name, code] = entry.split(":");
    return { name, code: code ?? null, country };
  });

/** States and provinces of the countries where most listings are. */
const REGIONS: Region[] = [
  ...parse(
    "United States",
    "Alabama:AL|Alaska:AK|Arizona:AZ|Arkansas:AR|California:CA|Colorado:CO|Connecticut:CT|Delaware:DE|Florida:FL|Georgia:GA|Hawaii:HI|Idaho:ID|Illinois:IL|Indiana:IN|Iowa:IA|Kansas:KS|Kentucky:KY|Louisiana:LA|Maine:ME|Maryland:MD|Massachusetts:MA|Michigan:MI|Minnesota:MN|Mississippi:MS|Missouri:MO|Montana:MT|Nebraska:NE|Nevada:NV|New Hampshire:NH|New Jersey:NJ|New Mexico:NM|New York:NY|North Carolina:NC|North Dakota:ND|Ohio:OH|Oklahoma:OK|Oregon:OR|Pennsylvania:PA|Rhode Island:RI|South Carolina:SC|South Dakota:SD|Tennessee:TN|Texas:TX|Utah:UT|Vermont:VT|Virginia:VA|Washington:WA|West Virginia:WV|Wisconsin:WI|Wyoming:WY",
  ),
  ...parse(
    "Canada",
    "Alberta:AB|British Columbia:BC|Manitoba:MB|New Brunswick:NB|Newfoundland and Labrador:NL|Nova Scotia:NS|Ontario:ON|Prince Edward Island:PE|Quebec:QC|Québec|Saskatchewan:SK",
  ),
  ...parse(
    "India",
    "Andhra Pradesh|Assam|Bihar|Chhattisgarh|Goa|Gujarat|Haryana|Himachal Pradesh|Jharkhand|Karnataka|Kerala|Madhya Pradesh|Maharashtra|Odisha|Punjab|Rajasthan|Tamil Nadu|Telangana|Uttar Pradesh|Uttarakhand|West Bengal",
  ),
  ...parse(
    "China",
    "Anhui|Fujian|Gansu|Guangdong|Guangxi|Guizhou|Hainan|Hebei|Heilongjiang|Henan|Hubei|Hunan|Inner Mongolia|Jiangsu|Jiangxi|Jilin|Liaoning|Shaanxi|Shandong|Shanxi|Sichuan|Xinjiang|Yunnan|Zhejiang",
  ),
  ...parse("Australia", "New South Wales:NSW|Queensland:QLD|South Australia:SA|Tasmania:TAS|Victoria:VIC|Western Australia:WA"),
  ...parse(
    "Germany",
    "Baden-Württemberg|Bavaria|Brandenburg|Hesse|Lower Saxony|North Rhine-Westphalia|Rhineland-Palatinate|Saarland|Saxony|Saxony-Anhalt|Schleswig-Holstein|Thuringia",
  ),
];

const COUNTRIES = new Set(REGIONS.map((r) => r.country));

export const LOCATION_RULE =
  "State a supplier's location only as written in its \"location\" field. Never add, guess or complete a state, province or region that is not there, even if you think you know it. If the user asks for a state and a listing gives none, say the state is not listed on Suplymate; do not say the supplier is in that state or in another one.";

/** "Franklin, United States" -> ["Franklin", "United States"]. */
const partsOf = (s: Listed): string[] => (s.location ?? "").split(",").map((p) => p.trim()).filter(Boolean);

/** A state named by the listing itself. "Michigan City" and a city called Washington are not states. */
function listsRegion(s: Listed, region: Region): boolean {
  return partsOf(s)
    .slice(1)
    .some((p) => {
      const part = p.replace(/[\d-]+$/, "").trim();
      return fold(part) === fold(region.name) || part === region.code;
    });
}

const countryOf = (s: Listed): string | null => s.country || detectCountry(s.location ?? "");

/** The listing's country has states we know, and the listing names none of them. */
function lacksRegion(s: Listed): boolean {
  const country = countryOf(s);
  return country !== null && COUNTRIES.has(country) && !REGIONS.some((r) => r.country === country && listsRegion(s, r));
}

let lastAsked: { text: string; region: Region | null } | null = null;

/** The state the buyer wants suppliers in. One text is asked about per supplier, so keep the answer. */
function askedRegion(text: string): Region | null {
  if (lastAsked?.text !== text) lastAsked = { text, region: findAskedRegion(text) };
  return lastAsked.region;
}

/** A delivery address does not count as where suppliers must be. */
function findAskedRegion(text: string): Region | null {
  const source = text.replace(/\b(?:deliver|ship|sent|send|export)\w*\b[^.?!]*?\bto\b[^.?!]*/gi, " ");
  const folded = fold(source);
  const found = REGIONS.filter((r) => hasTerm(folded, r.name)).sort(
    // The longest name wins: "West Virginia" is not Virginia.
    (a, b) => b.name.length - a.name.length || termSpans(folded, a.name)[0][0] - termSpans(folded, b.name)[0][0],
  )[0];
  if (found) return found;
  const code = source.match(/(?:\b(?:in|near|from|around)|,)\s+([A-Z]{2,3})\b/)?.[1];
  return REGIONS.find((r) => r.code === code) ?? null;
}

/** The state the buyer asked for, when this listing cannot confirm or deny it. */
export function unconfirmedRegion(s: Listed, text: string): string | null {
  const region = askedRegion(text);
  if (!region || countryOf(s) !== region.country || !lacksRegion(s)) return null;
  // "New York, United States" does answer a request for New York.
  return fold(partsOf(s)[0] ?? "") === fold(region.name) ? null : region.name;
}

/** The location line given to the model: the stored text, and what it lacks. */
export function locationForModel(s: Omit<Listed, "name">): string {
  const listed = { name: "", ...s };
  const stored = s.location || s.country;
  if (!stored) return "not listed";
  return lacksRegion(listed) ? `${stored} (state/province not listed)` : stored;
}

const escape = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const LEGAL = /[\s,]+(?:corporation|corp|incorporated|inc|llc|ltd|limited|plc|gmbh|ag|co|company|holdings|group)\.?$/i;
const NEGATED = /\b(?:not|no|cannot|if|whether|unless|confirm|verify|check)\b|n['’]t\b/i;

/** "Kaiser Aluminum Corporation" is usually shortened to "Kaiser Aluminum". */
function shortName(name: string): string {
  let short = name.trim();
  while (LEGAL.test(short)) short = short.replace(LEGAL, "");
  return short.length >= 5 ? short : name.trim();
}

/**
 * Replaces a state the reply attached to a supplier with the stored location:
 * "Kaiser Aluminum (Franklin, PA)" -> "Kaiser Aluminum (Franklin, United States)".
 * `shown` are the suppliers of this answer; others in `directory` count only
 * when the reply names them (a follow-up question about an earlier answer).
 */
export function removeInventedRegions(reply: string, shown: Listed[], directory: Listed[] = []): string {
  const named = directory.filter((s) => s.location && reply.includes(shortName(s.name)));
  const suppliers = [...shown, ...named].filter((s) => partsOf(s).length > 0);
  const citiesOf = (s: Listed) => partsOf(s)[0].split("/").map((c) => c.trim()).filter(Boolean);
  let text = reply;

  for (const s of suppliers) {
    const rest = partsOf(s).slice(1).join(", ");
    const country = countryOf(s);
    const tail = `(?:,?\\s*(?:${[country, "United States", "USA", "U\\.S\\.A?\\.?", "US"].filter(Boolean).join("|")})(?![\\p{L}\\p{N}]))?`;

    const pattern = (allowed: (r: Region) => boolean) => {
      const wrong = REGIONS.filter((r) => fold(r.name) !== fold(country ?? "") && !allowed(r)).sort((a, b) => b.name.length - a.name.length);
      const words = wrong.flatMap((r) => [escape(r.name), ...(r.code ? [r.code] : [])]).join("|");
      return `(?:(?:the\\s+)?(?:state|province)\\s+of\\s+)?(?:${words})(?![\\p{L}\\p{N}])`;
    };

    for (const city of citiesOf(s)) {
      const sameCity = suppliers.filter((o) => citiesOf(o).includes(city));
      const region = pattern(
        (r) =>
          sameCity.some((o) => listsRegion(o, r)) ||
          // "Franklin, Washington and Chicago" lists three suppliers' cities.
          suppliers.some((o) => citiesOf(o).some((c) => fold(c) === fold(r.name))),
      );
      const re = new RegExp(
        `(?<![\\p{L}\\p{N}])(?<!\\b(?:deliver\\w*|ship\\w*)\\s+to\\s+)(${escape(city)})(?:\\s*\\(\\s*${region}\\s*\\)|(?:\\s*[,/–-]\\s*|\\s+)(?:in\\s+)?${region})${tail}`,
        "gu",
      );
      text = text.replace(re, (_m, c: string) => (rest ? `${c}, ${rest}` : c));
    }

    // The state given without the city: "Kaiser Aluminum is based in California".
    const name = `${escape(shortName(s.name))}(?:${escape(s.name.trim().slice(shortName(s.name).length))})?`;
    const region = pattern((r) => listsRegion(s, r) || citiesOf(s).some((c) => fold(c) === fold(r.name)));
    const claims: [RegExp, string][] = [
      [new RegExp(`(${name}\\s*\\(\\s*)${region}${tail}(?=\\s*\\))`, "gu"), partsOf(s).join(", ")],
      [
        new RegExp(
          `(${name}(?:,?\\s+|\\s*\\(|[^.!?\\n]{0,60}?\\b(?:based|located|headquartered|situated)\\s+)(?:in|out of)\\s+)${region}${tail}`,
          "gu",
        ),
        partsOf(s).join(", "),
      ],
      [new RegExp(`(${name}[^.!?\\n]{0,20}?\\ban?\\s+)${region}(?=-based\\b)`, "gu"), country ?? partsOf(s).join(", ")],
    ];
    for (const [re, stored] of claims) {
      text = text.replace(re, (match: string, before: string, offset: number, whole: string) => {
        const sentence = whole.slice(0, offset).split(/[.!?\n]/).pop() + before;
        // "I can't confirm that Kaiser is in California" is right as it stands,
        // and a second supplier in between is the one the state belongs to.
        const other = suppliers.some((o) => o.name !== s.name && before.includes(shortName(o.name)));
        return other || NEGATED.test(sentence) ? match : `${before}${stored}`;
      });
    }
  }
  return text;
}

/** Says which suppliers' state is unknown, unless the reply already does. */
export function noteUnconfirmedRegion(reply: string, shown: Listed[], text: string): string {
  const open = shown.map((s) => ({ name: s.name, region: unconfirmedRegion(s, text) })).filter((s) => s.region);
  if (!open.length) return reply;
  const region = open[0].region!;
  const said = reply
    .split(/[.!?\n]+/)
    .some((x) => (hasTerm(fold(x), region) || /\b(?:state|province)\b/i.test(x)) && /\b(?:not|no|cannot|without)\b|n['’]t\b/i.test(x));
  if (said) return reply;
  const names = new Intl.ListFormat("en").format(open.map((s) => s.name));
  return `${reply}\n\nNo state or province is listed for ${names}, so I can't confirm a location in ${region}. Ask them before you decide.`;
}

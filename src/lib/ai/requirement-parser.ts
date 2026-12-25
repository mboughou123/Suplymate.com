// Turns a free-text sourcing request into a structured requirement the matching
// engine and material intelligence can act on. Heuristic (no model call) so it
// works in demo mode and keeps the LLM grounded when it is available.

import { detectIndustries, type Industry } from "@/data/industries";
import { detectMaterials, type MaterialCatalogEntry } from "@/data/material-catalog";
import { detectCountry } from "@/lib/ai/places";
import { fold, termSpans } from "@/lib/ai/text-match";

export type Intent =
  | "find_suppliers"
  | "compare_suppliers"
  | "material_info"
  | "material_substitute"
  | "price"
  | "delivery"
  | "sourcing_plan"
  | "rfq"
  | "general";

export type Quantity = { value: number; unit: string; raw: string };

export type ParsedRequirement = {
  text: string;
  intent: Intent;
  materials: MaterialCatalogEntry[];
  industries: Industry[];
  quantity: Quantity | null;
  /** Destination / preferred sourcing region as written by the user. */
  location: string | null;
  /** Country of `location`, spelled as in the supplier directory. */
  country: string | null;
  /** The place is where goods go ("delivered to X"), not where to source from. */
  isDestination: boolean;
  /** Whether the user reads as a beginner who needs guidance, not just data. */
  beginner: boolean;
  /** Significant tokens for fuzzy supplier matching. */
  keywords: string[];
};

const UNIT_WORDS =
  "tons?|tonnes?|t|kg|kilograms?|lbs?|pounds?|pcs?|pieces?|units?|meters?|metres?|m|mm|sheets?|coils?|pallets?|boxes?|containers?|rolls?|bags?|m2|m²|m3|m³|bf|board feet";

const STOP = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "need", "want", "find", "some",
  "what", "which", "where", "when", "have", "are", "you", "can", "please", "about", "best",
  "cheapest", "supplier", "suppliers", "compare", "price", "prices", "delivery", "deliver",
  "material", "materials", "product", "products", "manufacturer", "manufacturers", "vendor", "vendors", "company", "companies",
  "give", "show", "list", "looking", "source", "sourcing", "good", "cheap", "fournisseur", "fournisseurs", "proveedor", "proveedores",
  "delivered", "help", "would", "like", "should", "there", "their", "them", "they",
]);

// The other site languages, matched on folded text. Scripts without spaces, or
// with prefixes and suffixes on the word, are matched anywhere.
const QUOTE_REQUEST =
  /\b(?:demande de devis|solicitud de cotizacion|angebotsanfrage|richiesta di preventivo|pedido de cotacao|offerteaanvraag|teklif talebi)|طلب عرض سعر|कोटेशन अनुरोध|見積依頼|견적 요청|询价/;
const PRICE = /\b(?:prix|precios?|preise?|prezz[oi]|precos?|prijs|prijzen|fiyat\p{L}*)(?!\p{L})|سعر|أسعار|कीमत|価格|가격|价/u;

function detectIntent(lower: string): Intent {
  const folded = fold(lower);
  if (QUOTE_REQUEST.test(folded)) return "rfq";
  if (/\b(rfq|request for quote|quote request|send (a )?(request|rfq))\b/.test(lower)) return "rfq";
  if (/\b(replace|substitute|alternative|alternatives|instead of|cheaper material|swap)\b/.test(lower)) {
    return "material_substitute";
  }
  const mentionsPrice = /\b(price|prices|pricing|cost|costs|cheap|cheapest|expensive|budget|how much)\b/.test(lower) || PRICE.test(folded);
  const mentionsSupplier = /\b(supplier|suppliers|vendor|vendors|manufacturer|manufacturers|mill|mills|factory|factories)\b/.test(lower);
  // "Compare steel and aluminum prices" is a price question; "compare these suppliers" is not.
  if (mentionsPrice && !mentionsSupplier) return "price";
  if (/\b(compare|comparison|versus|vs\.?|which (one|supplier) is better|best delivery)\b/.test(lower)) {
    return "compare_suppliers";
  }
  if (mentionsPrice) return "price";
  if (/\b(delivery|lead time|shipping|ship|deliver|how long|fastest)\b/.test(lower)) return "delivery";
  if (/\b(start|starting|launch|build a house|building a house|new business|first time|beginner|how do i|where do i start|what do i need|plan|strategy|roadmap|steps)\b/.test(lower)) {
    return "sourcing_plan";
  }
  if (/\b(difference between|what is|what's|properties|grade|grades|spec|specification|applications?|used for|explain)\b/.test(lower)) {
    return "material_info";
  }
  if (/\b(find|source|sourcing|looking for|need|want|supplier|suppliers|manufacturer|manufacturers|vendor|vendors|mill|mills|factory|fournisseurs?|besoin|cherche|proveedor(es)?|busco|necesito|lieferant(en)?|fornitor[ei])\b/.test(lower)) {
    return "find_suppliers";
  }
  return "general";
}

function parseQuantity(text: string): Quantity | null {
  const re = new RegExp(`(\\d[\\d,.]*)\\s*(${UNIT_WORDS})\\b`, "i");
  const m = text.match(re);
  if (!m) return null;
  const value = Number(m[1].replace(/,/g, ""));
  if (!Number.isFinite(value)) return null;
  return { value, unit: m[2].toLowerCase(), raw: m[0] };
}

function parseLocation(text: string): string | null {
  // "in California", "to San Diego", "delivered to Rotterdam, Netherlands", "from Turkey", "in the UAE"
  const re =
    /\b(?:in|to|near|from|within|around)\s+(?:the\s+)?((?:[A-Z][\w'-]+)(?:\s+(?:[A-Z][\w'-]+|of|the|and|&))*(?:,\s*[A-Z][\w'-]+(?:\s+[A-Z][\w'-]+)*)?)/g;
  let best: string | null = null;
  for (const m of text.matchAll(re)) {
    const candidate = m[1].trim();
    // Skip material/industry words that happen to be capitalised at sentence start.
    if (/^(I|We|Please|Find|Compare|Need|Steel|Aluminum|Aluminium|Copper)$/i.test(candidate)) continue;
    if (!best || candidate.length > best.length) best = candidate;
  }
  return best;
}

// "titanium steel", "Hardox steel", "acier anti-abrasion": one material, not two.
const STEEL_FAMILY =
  /\b(?:stainless|inox|titanium|wear|(?:wear|abrasion)[- ]resistant|anti[- ]?abrasion|hardox|3(?:04|16)l?)[- ]+steels?\b|\bacier[- ]+(?:inox|anti[- ]?abrasion)\b/g;

/** Materials in the order the buyer named them. */
function materialsOf(text: string): MaterialCatalogEntry[] {
  const folded = fold(text);
  const plainSteel = detectMaterials(folded.replace(STEEL_FAMILY, " ")).some((m) => m.id === "steel");
  const found = detectMaterials(folded)
    .filter((m) => m.id !== "steel" || plainSteel)
    .map((m) => ({ m, spans: [m.name, ...m.aliases].flatMap((t) => termSpans(folded, t)) }));
  // "glass wool" is insulation, "stainless steel" is not carbon steel: drop a
  // material that only appears inside a longer name of another one.
  const inside = (x: [number, number], y: [number, number]) => y[0] <= x[0] && y[1] >= x[1] && y[1] - y[0] > x[1] - x[0];
  return found
    .filter((f) => !f.spans.length || !f.spans.every((x) => found.some((o) => o !== f && o.spans.some((y) => inside(x, y)))))
    .sort((x, y) => Math.min(...x.spans.map((v) => v[0])) - Math.min(...y.spans.map((v) => v[0])))
    .map((f) => f.m);
}

/** "steel from Germany delivered to Mexico" sources from Germany. */
function sourceCountry(text: string): string | null {
  const from = text.match(/\b(?:from|made in|based in)\s+(.+?)(?=\s+(?:delivered|shipped|to)\b|[,.?!]|$)/i)?.[1];
  return from ? detectCountry(from) : null;
}

// Product words of the other site languages (folded), as the English word that
// supplier listings use.
const PRODUCT_WORDS: [RegExp, string][] = [
  [/أنابيب|أنبوب|مواسير|पाइप|管|パイプ|파이프|강관|rohre?n?\b|\b(?:tuyaux?|tub(?:os?|i)|buis|buizen|boru\p{L}*)(?!\p{L})/u, "pipe"],
  [/صفائح|ألواح|शीट|प्लेट|板|シート|강판|시트/, "sheet"],
  [/حديد التسليح|सरिया|钢筋|鉄筋|철근/, "rebar"],
  [/كابل|केबल|电缆|ケーブル|케이블/, "cable"],
  [/صمام|वाल्व|阀|バルブ|밸브/, "valve"],
  [/مضخ|पंप|泵|ポンプ|펌프/, "pump"],
];

function keywordsOf(text: string, place: string): string[] {
  const placeWords = new Set(fold(place).split(/[^a-z0-9]+/));
  const products = PRODUCT_WORDS.filter(([re]) => re.test(fold(text))).map(([, word]) => word);
  return Array.from(
    new Set([
      ...products,
      ...fold(text)
        .replace(/[^a-z0-9\s-]/g, " ")
        .split(/\s+/)
        .filter((t) => t.length > 3 && !STOP.has(t) && !placeWords.has(t) && !detectCountry(t) && !/^(tons?|tonnes?|kilograms?|pounds?|pieces?|units?|met(er|re)s?)$/.test(t)),
    ]),
  ).slice(0, 12);
}

export function parseRequirement(text: string): ParsedRequirement {
  const trimmed = text.trim();
  const lower = trimmed.toLowerCase();
  const materials = materialsOf(trimmed);
  const industries = detectIndustries(trimmed);
  const beginner =
    /\b(start(ing)? (a|my) (business|company|factory|brand)|build(ing)? a house|don'?t know|not sure|new to|first time|beginner|where do i (start|begin)|what (materials|do i need))\b/.test(
      lower,
    );

  let intent = detectIntent(lower);
  // "316L stainless pipe" on a sourcing platform means "who has it?"; the
  // material card is shown next to the suppliers.
  if (intent === "general" && materials.length > 0) intent = "find_suppliers";
  // "give hardware components", "biomedical equipment": naming a sector is a sourcing request.
  if (intent === "general" && industries.length > 0) intent = "find_suppliers";
  if (beginner && intent !== "material_info") intent = "sourcing_plan";

  const source = sourceCountry(trimmed);
  const country = source ?? detectCountry(trimmed);
  const location = source ?? parseLocation(trimmed) ?? country;

  return {
    text: trimmed,
    intent,
    materials,
    industries,
    quantity: parseQuantity(trimmed),
    location,
    country,
    isDestination: !source && /\b(deliver\w*|ship\w*|sent|send|export\w*)\b[^.?!]*\bto\b/i.test(trimmed),
    beginner,
    keywords: keywordsOf(trimmed, `${location ?? ""} ${country ?? ""}`),
  };
}

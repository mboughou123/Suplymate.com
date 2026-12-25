// Supplier matching engine.
//
// Scores real Suplymate suppliers against a parsed requirement. Every component
// is derived only from data we actually hold — when a signal is missing the
// component is `null` ("no data") rather than an invented number, and the
// overall score is the weighted mean of the components we could compute.

import type { Supplier } from "@/data/suppliers";
import { industryForLegacyCategory, textInIndustry } from "@/data/industries";
import type { MaterialCatalogEntry } from "@/data/material-catalog";
import type { ParsedRequirement } from "@/lib/ai/requirement-parser";
import { unconfirmedRegion } from "@/lib/ai/supplier-location";
import { fold, hasTerm, termSpans } from "@/lib/ai/text-match";
import {
  isCatalogueVerified,
  publicMoq,
  sourcedGoogleRating,
  sourcedGoogleReviews,
  sourcedProductNames,
  suplymateProfileScore,
} from "@/lib/sourced-facts";

export type MatchComponent = "price" | "delivery" | "quality" | "location" | "trust";

export type MatchBreakdown = Record<MatchComponent, number | null>;

export type SupplierMatch = {
  supplier: {
    id: string;
    name: string;
    location: string;
    country: string | null;
    category: string | null;
    industry: string | null;
    logoUrl: string | null;
    imageUrl: string | null;
    verified: boolean;
    trustScore: number | null;
    rating: number | null;
    reviews: number | null;
    moq: string | null;
    products: string[];
    website: string | null;
  };
  relevance: number;
  overall: number;
  breakdown: MatchBreakdown;
  reasons: string[];
  /** The "Lists <product>" reason in the visitor's language, when there is one. */
  listed?: string;
  gaps: string[];
};

const WEIGHTS: Record<MatchComponent, number> = {
  price: 0.2,
  delivery: 0.2,
  quality: 0.2,
  location: 0.2,
  trust: 0.2,
};

const REGIONS: Record<string, string[]> = {
  europe: ["germany", "france", "italy", "spain", "netherlands", "belgium", "poland", "united kingdom", "uk", "turkey", "sweden", "austria", "czech", "portugal", "romania", "greece"],
  "north america": ["united states", "usa", "us", "canada", "mexico", "california", "texas", "new york", "san diego", "ohio", "michigan", "illinois", "florida"],
  "middle east": ["united arab emirates", "uae", "dubai", "saudi arabia", "qatar", "oman", "bahrain", "kuwait", "egypt", "jordan"],
  asia: ["china", "india", "vietnam", "japan", "korea", "south korea", "taiwan", "thailand", "indonesia", "malaysia", "singapore", "bangladesh", "pakistan"],
  africa: ["morocco", "south africa", "nigeria", "kenya", "algeria", "tunisia", "egypt", "ghana"],
  "south america": ["brazil", "argentina", "chile", "colombia", "peru"],
};

function regionOf(place: string): string | null {
  const p = place.toLowerCase();
  for (const [region, names] of Object.entries(REGIONS)) {
    if (p.includes(region) || names.some((n) => p.includes(n))) return region;
  }
  return null;
}

/** The supplier is in the city, or failing that the country, the buyer named. */
function inPlace(s: { country?: string | null; city?: string; location: string }, req: ParsedRequirement): boolean {
  if (!req.location) return false;
  if (req.country && s.country) return fold(s.country) === fold(req.country);
  return hasTerm(fold([s.country, s.city, s.location].filter(Boolean).join(" ")), req.location);
}

/** "steel in mumbai": resolve a lowercase city from the directory itself. */
function withCity(suppliers: Supplier[], req: ParsedRequirement): ParsedRequirement {
  // Keep a place the buyer spelled out; a bare country can still get its city.
  if (req.location && req.location !== req.country) return req;
  const after = fold(req.text).match(/\b(?:in|near|from|around|to|a|en)\s+([\p{L}\s-]{4,})/u)?.[1];
  if (!after) return req;
  const city = suppliers.find(
    (s) => s.city && s.city.length > 3 && s.city !== req.country && hasTerm(after, s.city) && (!req.country || s.country === req.country),
  )?.city;
  return city ? { ...req, location: city, keywords: req.keywords.filter((k) => !fold(city).includes(k)) } : req;
}

function clamp(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function isVerified(s: Supplier): boolean {
  return isCatalogueVerified(s);
}

type Texts = {
  /** Name and the supplier's own product lines: what they really make. */
  makes: string;
  /** Default product list given to every import of a category: weak evidence. */
  template: string;
  description: string;
  products: string[];
};

const textCache = new WeakMap<Supplier, Texts>();

function textsOf(s: Supplier): Texts {
  let texts = textCache.get(s);
  if (!texts) {
    const products = [...sourcedProductNames(s), ...(s.featuredProducts ?? []).map((p) => p.name)];
    texts = {
      makes: fold([s.name, ...products].join(" | ")),
      template: fold((s.products ?? []).join(" | ")),
      description: fold(s.description ?? ""),
      products,
    };
    textCache.set(s, texts);
  }
  return texts;
}

const termsOf = (m: MaterialCatalogEntry): string[] =>
  // Chemical symbols are fine to type, but too short to look for in listings.
  [m.name.replace(/\s*\(.*\)/, ""), ...m.aliases].filter((t) => t.length > 2);

/** How clearly a listing shows it supplies a material: 0 = never mentioned. */
function materialEvidence(s: Supplier, m: MaterialCatalogEntry): number {
  const t = textsOf(s);
  const terms = termsOf(m);
  // A named product line is stronger proof than a word in the company name.
  if (t.products.some((p) => terms.some((x) => hasTerm(fold(p), x)))) return 60;
  if (terms.some((x) => hasTerm(t.makes, x))) return 50;
  if (terms.some((x) => hasTerm(t.description, x))) return 35;
  if (terms.some((x) => hasTerm(t.template, x))) return 22;
  return 0;
}

function relevanceScore(
  s: Supplier,
  req: ParsedRequirement,
  materials: MaterialCatalogEntry[],
): { score: number; hits: string[] } {
  const t = textsOf(s);
  const hits: string[] = [];
  let score = 0;

  let best = 0;
  let sector = false;
  const category = industryForLegacyCategory(s.category ?? s.industry);
  const asked = fold(req.text);
  for (const m of materials) {
    const evidence = materialEvidence(s, m);
    if (!evidence) continue;
    hits.push(m.name);
    // "HDPE" is one plastic among many: prefer listings that say HDPE itself.
    const typed = termsOf(m).some((x) => hasTerm(asked, x) && (hasTerm(t.makes, x) || hasTerm(t.description, x)));
    best = Math.max(best, evidence + (typed ? 10 : 0));
    sector ||= category?.id === m.industry;
  }
  score += best + (sector ? 10 : 0);

  // Without a named material, the sector carries the request. What the supplier
  // makes outranks its directory category: a cable mill filed under a legacy
  // hardware category is not a bearing supplier.
  if (!best) {
    let sectorScore = 0;
    for (const ind of req.industries) {
      const points = textInIndustry(t.makes, ind)
        ? 35
        : textInIndustry(t.template, ind)
          ? 25
          : category?.id === ind.id
            ? 10
            : 0;
      if (points) hits.push(ind.name);
      sectorScore = Math.max(sectorScore, points);
    }
    score += sectorScore;
  }

  // The remaining words ("plate", "corrugated", "centrifugal") pick between
  // suppliers of the same material. Words naming another requested material
  // must not count towards this one.
  const named = req.materials.flatMap((m) => fold([m.name, ...m.aliases].join(" ")).split(/[^a-z0-9]+/));
  const words = req.keywords.filter((k) => !named.includes(k) || /\d/.test(k) || ["plate", "sheet", "coil", "tube", "wire", "fittings", "bar"].includes(k));
  const unit = best ? 1 : 1.6;
  let wordScore = 0;
  for (const k of words) {
    const points = hasTerm(t.makes, k) ? 10 : hasTerm(t.template, k) ? 5 : hasTerm(t.description, k) ? 4 : 0;
    if (points) hits.push(k);
    wordScore += points * unit;
  }
  score += Math.min(best ? 30 : 50, wordScore);

  return { score: clamp(score), hits: Array.from(new Set(hits)) };
}

export function scoreSupplierMatch(
  s: Supplier,
  req: ParsedRequirement,
  materials: MaterialCatalogEntry[] = req.materials,
): SupplierMatch | null {
  const { score: relevance, hits } = relevanceScore(s, req, materials);
  const specific = req.materials.length > 0 || req.industries.length > 0 || req.keywords.length > 0;
  if (specific && relevance === 0) return null;

  const reasons: string[] = [];
  const gaps: string[] = [];

  // Quality — public rating / reviews.
  let quality: number | null = null;
  const rating = sourcedGoogleRating(s);
  const reviews = sourcedGoogleReviews(s);
  if (rating != null) {
    quality = clamp((rating / 5) * 100 - (reviews != null && reviews < 5 ? 10 : 0));
    reasons.push(`Rated ${rating.toFixed(1)}/5${reviews ? ` from ${reviews} public reviews` : ""}`);
  } else {
    gaps.push("No public rating yet");
  }

  // Trust — data completeness + verification.
  let trust: number | null = null;
  const profileScore = suplymateProfileScore(s);
  trust = profileScore;
  reasons.push(`Listing completeness ${profileScore}/100`);

  // Location — only when the buyer stated one.
  let location: number | null = null;
  if (req.location) {
    // The listing names no state: that is unknown, not "elsewhere".
    const unconfirmed = unconfirmedRegion(s, req.text);
    if (unconfirmed) gaps.unshift(`State not listed: ask whether they are in ${unconfirmed}`);
    const want = req.location.toLowerCase();
    const where = [s.country, s.city, s.location].filter(Boolean).join(" ").toLowerCase();
    if (inPlace(s, req)) {
      location = 98;
      reasons.push(`Based in ${s.city ? `${s.city}, ` : ""}${s.country ?? s.location}`);
    } else {
      const wr = regionOf(req.country ?? want);
      const sr = where ? regionOf(where) : null;
      const ships = (s.deliveryRegions ?? []).some((r) => {
        const rl = r.toLowerCase();
        return rl.includes(want) || (wr && rl.includes(wr)) || rl.includes("worldwide") || rl.includes("global");
      });
      if (ships) {
        location = 80;
        reasons.push(`Ships to ${req.location}`);
      } else if (wr && sr && wr === sr) {
        location = 65;
        reasons.push(`Same region (${wr})`);
      } else {
        location = 30;
        if (!unconfirmed) gaps.unshift(`Not located in or listed as shipping to ${req.location}`);
      }
    }
  }

  // Delivery — regions declared or lead time stated.
  // Lead time and price are not scored unless a sourced figure exists.
  // Category-default MOQs and country-derived regions are not performance data.
  const delivery: number | null = null;
  gaps.push("Lead time not published — ask in an RFQ");
  const price: number | null = null;
  gaps.push("No public pricing — request a quote");

  const breakdown: MatchBreakdown = { price, delivery, quality, location, trust };
  // A place the buyer named matters more than how complete a listing is.
  const weights = { ...WEIGHTS, location: WEIGHTS.location * 2 };
  let weight = 0;
  let sum = 0;
  for (const key of Object.keys(WEIGHTS) as MatchComponent[]) {
    const v = breakdown[key];
    if (v != null) {
      sum += v * weights[key];
      weight += weights[key];
    }
  }
  const componentScore = weight > 0 ? sum / weight : 50;
  // Relevance carries the most weight: a great supplier for the wrong material is not a match.
  // A checked listing breaks near-ties, since most mills have no public rating.
  const verifiedBonus = isVerified(s) ? 6 : 0;
  const overall = clamp((specific ? relevance * 0.7 + componentScore * 0.3 : componentScore) + verifiedBonus);

  const missing = materials.filter((m) => !materialEvidence(s, m));
  if (materials.length && missing.length === materials.length) {
    gaps.unshift(`${missing.map((m) => m.name).join(", ")} not mentioned on this listing — ask first`);
  } else if (materials.length === 1 && materialEvidence(s, materials[0]) === 35) {
    gaps.unshift(`${materials[0].name} is only mentioned in the description — confirm they supply it`);
  }
  const product = textsOf(s).products.find((p) =>
    materials.length
      ? materials.some((m) => termsOf(m).some((x) => hasTerm(fold(p), x)))
      : req.keywords.some((k) => hasTerm(fold(p), k)),
  );
  if (product) reasons.unshift(`Lists ${product}`);
  if (hits.length) reasons.unshift(`Matches: ${hits.slice(0, 4).join(", ")}`);

  return {
    supplier: {
      id: s.id,
      name: s.name,
      location: s.location,
      country: s.country ?? null,
      category: s.category ?? null,
      industry: s.industry ?? null,
      logoUrl: s.logoUrl ?? null,
      imageUrl: s.imageUrl ?? null,
      verified: isVerified(s),
      trustScore: profileScore,
      rating,
      reviews,
      moq: publicMoq(s.moq, s.category),
      products: (s.products ?? []).slice(0, 6),
      website: s.website ?? null,
    },
    relevance,
    overall,
    breakdown,
    reasons: Array.from(new Set(reasons)).slice(0, 5),
    gaps: Array.from(new Set(gaps)).slice(0, 3),
  };
}

function rank(suppliers: Supplier[], req: ParsedRequirement, materials: MaterialCatalogEntry[]): SupplierMatch[] {
  // When some listings name the material, a supplier that merely shares its
  // sector is not an answer.
  let named = suppliers.filter((s) => materials.some((m) => materialEvidence(s, m) > 0));
  // Plastics are one catalogue entry but many products: a PVC cable maker does
  // not answer a request for HDPE.
  const polymers = materials.flatMap((m) => (m.id === "plastics-index" ? termsOf(m) : [])).filter(
    (x) => !/^plastic|^resin|^polymer/i.test(x) && hasTerm(fold(req.text), x),
  );
  if (polymers.length) {
    const exact = named.filter((s) => polymers.some((x) => hasTerm(`${textsOf(s).makes} ${textsOf(s).description}`, x)));
    if (exact.length) named = exact;
  }
  // 2 = in the city named, 1 = in the country, 0 = elsewhere. Where goods are
  // delivered to says nothing about where the supplier must be.
  const nearness = (s: SupplierMatch["supplier"]) => {
    if (req.isDestination || !req.location) return 0;
    if (req.location !== req.country && hasTerm(fold(s.location), req.location)) return 2;
    return inPlace(s, req) ? 1 : 0;
  };
  const seen = new Set<string>();
  return (named.length ? named : suppliers)
    .map((s) => scoreSupplierMatch(s, req, materials))
    .filter((m): m is SupplierMatch => m !== null)
    .sort(
      (a, b) =>
        nearness(b.supplier) - nearness(a.supplier) ||
        b.overall - a.overall ||
        b.relevance - a.relevance,
    )
    .filter((m) => !seen.has(fold(m.supplier.name)) && seen.add(fold(m.supplier.name)));
}

export function matchSuppliers(
  suppliers: Supplier[],
  requirement: ParsedRequirement,
  limit = 5,
): SupplierMatch[] {
  const req = withCity(suppliers, requirement);
  if (req.materials.length < 2) return rank(suppliers, req, req.materials).slice(0, limit);

  // Several materials: take the best supplier of each in turn. One ranking for
  // all would bury the specialists under general steel traders.
  const lists = req.materials.map((m) => rank(suppliers, req, [m]));
  const picked = new Map<string, SupplierMatch>();
  for (let i = 0; picked.size < limit && lists.some((l) => i < l.length); i++) {
    for (const l of lists) {
      if (l[i] && picked.size < limit && !picked.has(l[i].supplier.id)) picked.set(l[i].supplier.id, l[i]);
    }
  }
  return [...picked.values()];
}

/** Product shapes. A tube mill does not answer a request for sheet. */
const FORMS: string[][] = [
  ["sheet", "plate", "coil", "strip", "flat steel", "flat rolled", "tole", "chapa", "blech"],
  ["pipe", "tube", "tubing", "tubular", "hollow section", "tuyau", "tubo", "rohr", "tubi", "buis", "buizen", "boru", "أنابيب", "مواسير", "पाइप", "管", "パイプ", "파이프", "강관"],
  ["profile", "extrusion", "extruded", "section", "profil", "perfil"],
  ["bar", "rod", "rebar", "billet", "barre", "barra"],
  ["wire", "cable", "conductor", "fil", "alambre", "kabel"],
  ["bolt", "screw", "nut", "washer", "fastener", "stud", "boulon", "vis", "ecrou", "tornillo", "perno", "schraube"],
  ["bearing", "roulement", "rodamiento", "lager"],
  ["valve", "vanne", "valvula", "ventil"],
  ["flange", "fitting", "elbow", "bride", "raccord"],
  ["pump", "pompe", "bomba", "pumpe"],
  ["motor", "gearbox", "moteur"],
];

function formOf(text: string): string[] | null {
  const folded = fold(text);
  // The last shape named is the product: "bearing steel bar" is a bar.
  let best: { at: number; form: string[] } | null = null;
  for (const form of FORMS) {
    for (const word of form) {
      for (const [at] of termSpans(folded, word)) if (!best || at > best.at) best = { at, form };
    }
  }
  return best?.form ?? null;
}

/** The English name of the product shape in `text`: "roulement" -> "bearing". */
export function shapeOf(text: string): string | null {
  return formOf(text)?.[0] ?? null;
}

/** Finished parts, named without a material more often than not. */
const PARTS = new Set(["bolt", "bearing", "valve", "flange", "pump", "motor"]);

/**
 * Like matchItem, for a material the buyer never named ("steel" added to "hex
 * bolt" by the model). It may order suppliers of finished parts, not hide them.
 */
export function matchGuessedMaterial(suppliers: Supplier[], req: ParsedRequirement): SupplierMatch[] {
  const strict = matchItem(suppliers, req);
  if (!req.materials.length || !PARTS.has(shapeOf(req.text) ?? "")) return strict;
  const guessed = new Set(req.materials.flatMap((m) => fold([m.name, ...m.aliases].join(" ")).split(/[^a-z0-9]+/)));
  const open = matchItem(suppliers, { ...req, materials: [], keywords: req.keywords.filter((k) => !guessed.has(k)) });
  const seen = new Set(strict.map((m) => m.supplier.id));
  return [...strict, ...open.filter((m) => !seen.has(m.supplier.id))];
}

/** Below this a listing only shares a stray word with the item. */
const MIN_ITEM_RELEVANCE = 25;

/**
 * Suppliers for one line of a parts list, best first. Stricter than a chat
 * question: it returns nothing rather than a supplier of something else.
 */
export function matchItem(suppliers: Supplier[], requirement: ParsedRequirement): SupplierMatch[] {
  // "Galvanized steel sheet" is steel with a coating, not steel plus zinc.
  const metals = requirement.materials.filter((m) => m.id !== "zinc");
  const materials = metals.length ? metals : requirement.materials;
  const req = withCity(suppliers, { ...requirement, materials });
  const form = formOf(req.text);
  const makes = (s: Supplier) => form !== null && form.some((w) => hasTerm(textsOf(s).makes, w));
  const mentions = (s: Supplier) => form !== null && form.some((w) => hasTerm(textsOf(s).description, w));
  const candidates = materials.length ? suppliers.filter((s) => materials.some((m) => materialEvidence(s, m) >= 35)) : suppliers;

  if (form) {
    for (const fits of [makes, mentions]) {
      const found = rank(candidates.filter(fits), req, materials).filter((m) => m.relevance >= MIN_ITEM_RELEVANCE);
      if (found.length) return found;
    }
    // A shape on its own ("ball valves") with no maker listed: nothing to offer.
    if (!materials.length) return [];
    return rank(candidates, req, materials)
      .filter((m) => m.relevance >= MIN_ITEM_RELEVANCE)
      .map((m) => ({ ...m, gaps: [`${form[0][0].toUpperCase()}${form[0].slice(1)} not shown on this listing. Ask first`, ...m.gaps].slice(0, 3) }));
  }
  return rank(candidates, req, materials).filter((m) => m.relevance >= MIN_ITEM_RELEVANCE);
}

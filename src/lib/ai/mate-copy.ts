// Mate's own wording in the visitor's language: answers built from data, the
// sourcing plan, supplier facts and error messages.
//
// Supplier facts ("Rated 4.5/5") stay English while an answer is put together,
// because the AI model reads them too; `localizeAnswer` translates them last.

import { createTranslator, hasLocale } from "next-intl";
import { loadMessages } from "@/i18n/load-messages";
import { routing } from "@/i18n/routing";
import { loadMaterialCopy } from "@/lib/load-material-copy";
import { materialName, type MaterialCopy } from "@/lib/material-copy";
import { MATERIAL_CATALOG } from "@/data/material-catalog";
import { CATEGORY_KEYS } from "@/lib/catalog-names";
import { countryCode } from "@/lib/ai/places";
import type { AiResponse } from "@/lib/ai/aiService";
import type { SupplierMatch } from "@/lib/ai/supplier-matching";

export type Say = (key: string, values?: Record<string, string | number>) => string;

export type MateCopy = {
  locale: string;
  /** English name of the language, for the AI model. */
  language: string;
  t: Say;
  materials: MaterialCopy | null;
  /** A stored country or category name in the visitor's language. */
  country: (stored: string) => string;
  category: (stored: string) => string;
  /** "pipe", "valve": the product words the request parser adds. */
  product: (word: string) => string | null;
};

const PRODUCTS = new Set(["pipe", "sheet", "rebar", "cable", "valve", "pump"]);

export async function loadMateCopy(requested: unknown): Promise<MateCopy> {
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const [messages, materials] = await Promise.all([loadMessages(locale), loadMaterialCopy(locale)]);
  const regions = new Intl.DisplayNames([locale], { type: "region" });
  const catalog = createTranslator({ locale, messages, namespace: "catalog" as never }) as unknown as Say;
  return {
    locale,
    country: (stored) => {
      const code = locale === routing.defaultLocale ? null : countryCode(stored);
      return (code && regions.of(code)) || stored;
    },
    category: (stored) => (CATEGORY_KEYS[stored] ? catalog(`category.${CATEGORY_KEYS[stored]}`) : stored),
    product: (word) => (PRODUCTS.has(word) ? catalog(`product.${word}`) : null),
    language: new Intl.DisplayNames(["en"], { type: "language" }).of(locale) ?? "English",
    t: createTranslator({ locale, messages, namespace: "mateWorkspace" as never }) as unknown as Say,
    materials,
  };
}

/** The fixed English sentences the server produces, by `known.<key>`. First match wins. */
export const KNOWN_TEXT: Record<string, string> = {
  ratedReviews: "Rated {rating}/5 from {count} public reviews",
  rated: "Rated {rating}/5",
  noRating: "No public rating yet",
  completeness: "Listing completeness {score}/100",
  basedIn: "Based in {place}",
  shipsTo: "Ships to {place}",
  sameRegion: "Same region ({region})",
  notLocated: "Not located in or listed as shipping to {place}",
  stateNotListed: "State not listed: ask whether they are in {state}",
  noLeadTime: "Lead time not published — ask in an RFQ",
  noPricing: "No public pricing — request a quote",
  notMentioned: "{materials} not mentioned on this listing — ask first",
  descriptionOnly: "{materials} is only mentioned in the description — confirm they supply it",
  lists: "Lists {product}",
  matches: "Matches: {terms}",
  tooFastFiles: "You're sending files too quickly. Please wait {seconds}s and try again.",
  tooFast: "You're sending messages too quickly. Please wait {seconds}s and try again.",
  fileTooLarge: "This file is too large. The limit is 4 MB.",
  fileTooLong: "This file is too large to read. Please send a shorter list.",
  fileEmpty: "This file is empty.",
  pdfScan: "This PDF is a scan without readable text. Please send it as a photo (JPG or PNG) or as Excel.",
  unsupported: "Mate can read Excel (.xlsx), CSV, PDF, Word (.docx), text files and photos (JPG, PNG, WebP).",
  oldOffice: "This is an old Office file. Please save it as .xlsx or .docx and try again.",
  fileDamaged: "Mate couldn't open this file. It may be damaged or password protected.",
  fileNoText: "Mate couldn't find any text in this file.",
  photoUnreadable: "Mate couldn't read this photo. Try a sharper picture, or send the list as Excel, PDF or text.",
  invalid: "Invalid request.",
  messageRequired: "Message is required.",
  messageTooLong: "Message is too long (max {max} characters).",
  unavailable: "The assistant is temporarily unavailable. Please try again in a moment.",
};

const PATTERNS = Object.entries(KNOWN_TEXT).map(([key, text]) => ({
  key,
  re: new RegExp(`^${text.replace(/[.*+?^$()|[\]\\/]/g, "\\$&").replace(/\{(\w+)\}/g, "(?<$1>.+)")}$`),
}));

const ID_BY_NAME = new Map(MATERIAL_CATALOG.map((m) => [m.name, m.id]));

function nameOf(name: string, copy: MateCopy): string {
  return materialName(ID_BY_NAME.get(name) ?? name, copy.materials);
}

/** Translate a sentence the server wrote in English; unknown text is returned as is. */
export function sayKnown(text: string, copy: MateCopy): string {
  if (copy.locale === routing.defaultLocale) return text;
  for (const { key, re } of PATTERNS) {
    const found = text.match(re);
    if (!found) continue;
    const values = { ...found.groups };
    for (const list of ["materials", "terms"]) {
      if (values[list]) values[list] = values[list].split(", ").map((x) => copy.product(x) ?? nameOf(x, copy)).join(copy.locale === "ar" ? "، " : copy.locale === "zh" || copy.locale === "ja" ? "、" : ", ");
    }
    if (values.place) values.place = copy.country(values.place);
    return copy.t(`known.${key}`, values);
  }
  return text;
}

function localizeMatch(m: SupplierMatch, copy: MateCopy): SupplierMatch {
  const { supplier } = m;
  return {
    ...m,
    supplier: {
      ...supplier,
      country: supplier.country && copy.country(supplier.country),
      category: supplier.category && copy.category(supplier.category),
    },
    listed: m.reasons.filter((r) => r.startsWith("Lists ")).map((r) => sayKnown(r, copy))[0],
    reasons: m.reasons.map((r) => sayKnown(r, copy)),
    gaps: m.gaps.map((g) => sayKnown(g, copy)),
  };
}

export function localizeAnswer(answer: AiResponse, copy: MateCopy): AiResponse {
  const { materials } = copy;
  return {
    ...answer,
    requirement: {
      ...answer.requirement,
      materials: answer.requirement.materials.map((m) => nameOf(m, copy)),
      location: answer.requirement.location && copy.country(answer.requirement.location),
    },
    blocks: answer.blocks.map((b) => {
      switch (b.type) {
        case "supplier_matches":
          return { ...b, matches: b.matches.map((m) => localizeMatch(m, copy)) };
        case "request_matches":
          return {
            ...b,
            combined: b.combined.map((c) => ({ ...c, match: localizeMatch(c.match, copy) })),
            items: b.items.map((i) => ({ ...i, matches: i.matches.map((m) => localizeMatch(m, copy)) })),
          };
        case "price_comparison":
          return { ...b, rows: b.rows.map((r) => ({ ...r, name: materialName(r.id, materials) })) };
        case "material_intel":
          return {
            ...b,
            materials: b.materials.map((m) => ({
              ...m,
              ...materials?.materials[m.id],
              alternatives: m.alternatives.map((a) => ({ ...a, name: materialName(a.id ?? a.name, materials) })),
            })),
          };
        default:
          return b;
      }
    }),
  };
}

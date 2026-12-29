// Types and helpers behind the sub-category lists in this folder.

import type { SupplierCategory } from "@/data/suppliers";

/** English, French, Arabic and Chinese: the languages in the language menu. */
export type FilterName = { en: string; fr: string; ar: string; zh: string };

type Match = {
  /** Words for this type. They count only where every level above it matches too. */
  terms?: string[];
  /** Words that settle the whole path alone: "Hardox" is always wear-resistant steel plate. */
  sure?: string[];
  /** One word from each list settles it too, with anything between them: "PET" and "bottle". */
  both?: string[][];
  /** Phrases to ignore first, so "stainless steel" does not count as "steel". */
  except?: string[];
  /** Says what the item is made of. A text that says "aluminum" is not assumed to be steel. */
  base?: true;
  /** Rules out every other type: a "paper cup machine" is no paper cup. */
  only?: true;
};

export type FilterNode = Match & { id: string; name: FilterName; children: FilterNode[] };
export type FilterValue = Pick<Match, "except"> & { id: string; name: FilterName; terms: string[] };
/** Values of one attribute widen each other (round or square); attributes narrow each other. */
export type FilterAttribute = {
  id: string;
  /** Paths of the only types it applies to and is offered under: "304" is a grade of stainless. */
  under?: string[];
  values: FilterValue[];
};

export type CategoryFilterTree = {
  /** First part of every id, as in `metals/steel/plate/wear-resistant`. */
  id: string;
  category: SupplierCategory;
  types: FilterNode[];
  attributes: FilterAttribute[];
};

export type Names = [en: string, fr: string, ar: string, zh: string];

const named = ([en, fr, ar, zh]: Names): FilterName => ({ en, fr, ar, zh });

export const type = (id: string, names: Names, match: Match, children: FilterNode[] = []): FilterNode => ({
  id,
  name: named(names),
  ...match,
  children,
});

export const value = (id: string, names: Names | string, terms: string[], except?: string[]): FilterValue => ({
  id,
  // Standards and grades read the same in every language.
  name: typeof names === "string" ? named([names, names, names, names]) : named(names),
  terms,
  except,
});

/** A grade, found by every name in its label: "C45 (1045, S45C)" has three. `more` stays out of the label. */
export const grade = (label: string, ...more: string[]): FilterValue => {
  const names = label.split(/[(),]/).map((name) => name.trim()).filter(Boolean);
  return value(names[0]!.toLowerCase().replace(/[^a-z0-9.]+/g, "-"), label, [...names, ...more]);
};

/** A standard shown with the body that issues it: `standard("ASTM", "A36")` finds "A36" too. */
export const standard = (body: string, number: string, ...more: string[]): FilterValue =>
  value(`${body}-${number}`.toLowerCase().replace(/[^a-z0-9.]+/g, "-"), `${body} ${number}`, [number, ...more]);

/**
 * Sizes where one can end in another: "0.75 kW" holds "75 kW" and "1 1/2 inch"
 * holds "2 inch". Each size ignores the longer ones first.
 */
export const apart = (sizes: FilterValue[]): FilterValue[] =>
  sizes.map((size) => {
    const isLonger = (term: string) => size.terms.some((end) => term !== end && term.endsWith(end) && /[^a-z0-9]/i.test(term.at(-end.length - 1)!));
    return { ...size, except: [...(size.except ?? []), ...sizes.flatMap((other) => (other === size ? [] : other.terms.filter(isLonger)))] };
  });

/** Unit spellings in product names: "500ml", "500 ml". */
export const spelled = (n: string, ...units: string[]): string[] => units.flatMap((unit) => [`${n}${unit}`, `${n} ${unit}`]);

const fill = (label: Names | string, words: string): Names | string =>
  typeof label === "string" ? label.replace("#", words) : (label.map((name) => name.replace("#", words)) as Names);

/** One chip per figure: `figures("# g/m²", ["gsm", "g/m2"], "100", "200")`. */
export const figures = (label: Names | string, units: string[], ...numbers: string[]): FilterValue[] =>
  apart(numbers.map((n) => value(n, fill(label, n), spelled(n, ...units))));

/** One chip per code, found as it is written: `coded("# protection", "IP54", "IP65")`. */
export const coded = (label: Names | string, ...codes: string[]): FilterValue[] =>
  codes.map((code) => value(code.toLowerCase(), fill(label, code), [code]));

/** A length by a width, whichever side comes first. The signs × and * are read as x. */
export const dimensions = (a: string, b: string, ...more: string[]): FilterValue =>
  value(`${a}x${b}`, `${a} × ${b} mm`, [`${a} x ${b}`, `${b} x ${a}`, ...more].flatMap((size) => [size, `${size}mm`]));

/** "DIN 933", written "DIN933" just as often. */
export const norms = (body: string, ...numbers: string[]): FilterValue[] =>
  numbers.map((n) => value(`${body}-${n}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"), `${body} ${n}`, [`${body} ${n}`, `${body}${n}`]));

/** Goods named after something they are not: a "concrete mixer", a "hose clamp". */
export const followed = (word: string, ...others: string[]): string[] => others.map((other) => `${word} ${other}`);

/** Every word of these types or chips, for a level above that they should lead to. */
export const wordsOf = (items: Pick<Match, "terms">[]): string[] => items.flatMap((item) => item.terms ?? []);

/** Forms any metal comes in: types under a metal, or chips where the types say something else. */
const FORMS = {
  sheet: [["Sheet", "Tôles fines", "صفائح", "薄板"], ["sheet", "circle", "tole", "flat products", "flat rolled", "flat stainless"], ["sheet metal", "sheet pile", "sheet ingot", "perforated sheet", "tole forte", "toles fortes", "tole epaisse", "toles epaisses", "tole perforee", "toles perforees"]],
  plate: [["Plate", "Tôles fortes", "ألواح سميكة", "中厚板"], ["plate", "tole forte", "toles fortes", "tole epaisse", "toles epaisses", "plaque"]],
  coil: [["Coil", "Bobines", "لفائف", "卷材"], ["coil", "bobine", "flat products", "flat rolled", "flat stainless"]],
  strip: [["Strip", "Feuillards", "شرائط", "带材"], ["strip", "feuillard", "bande"]],
  foil: [["Foil", "Feuilles minces", "رقائق", "箔材"], ["foil", "shim stock", "tool wrap", "feuille mince", "feuilles minces", "papier aluminium"]],
  bar: [["Bar & rod", "Barres", "قضبان", "棒材"], ["bar", "rod", "rounds", "busbar", "barre", "rond", "meplat"], ["wire rod", "angle bar", "bar grating", "5 bar", "five bar"]],
  wire: [["Wire", "Fils", "أسلاك", "丝材"], ["wire", "fil"], ["wire mesh", "wire cloth", "wire rope", "wire edm", "wire cutting", "fil barbele"]],
  pipe: [["Pipe & tube", "Tubes", "أنابيب", "管材"], ["pipe", "tube", "tubing", "tuyau"]],
  ingot: [["Ingots, billets & slabs", "Lingots, billettes et brames", "سبائك خام وعروق وبلاطات", "锭、坯与板坯"], ["ingot", "billet", "bloom", "slab", "lingot", "billette", "brame"]],
  powder: [["Powder", "Poudres", "مساحيق", "粉末"], ["powder", "poudre"], ["powder coated", "powder coating", "powder metallurgy"]],
} satisfies Record<string, [names: Names, terms: string[], except?: string[]]>;

type Form = keyof typeof FORMS;
const formsOf = <T>(ids: Form[], build: (id: string, names: Names, terms: string[], except?: string[]) => T) =>
  ids.map((id) => {
    const [names, terms, except]: [Names, string[], string[]?] = FORMS[id];
    return build(id, names, terms, except);
  });

export const formTypes = (...ids: Form[]) =>
  formsOf(ids, (id, names, terms, except) => type(id, names, { terms, except }));
export const formChips = (...ids: Form[]) => formsOf(ids, value);

export const GALVANIZED = ["galvanized", "galvanised", "galvanise", "galvanisee"];
export const STAINLESS_PHRASES = ["stainless steel", "acier inoxydable", "aciers inoxydables", "acier inox", "aciers inox"];
export const NICKEL_WORDS = [
  "nickel", "cobalt", "superalloy", "superalliage", "inconel", "incoloy", "monel", "hastelloy", "haynes", "nimonic", "invar", "stellite",
];

/** Each grade by its AISI number, with the prefixes and the EN number it is also sold under. */
const aisi = (number: string, ...more: string[]) =>
  value(number.toLowerCase(), `AISI ${number}`, [number, `ss${number}`, `sus${number}`, `tp${number}`, ...more]);

export const STAINLESS_GRADES = [
  aisi("201"), aisi("202"), aisi("301", "1.4310"), aisi("303", "1.4305"),
  aisi("304", "304h", "1.4301"), aisi("304L", "1.4306", "1.4307"),
  aisi("309S", "1.4833"), aisi("310S", "1.4845"),
  aisi("316", "1.4401"), aisi("316L", "1.4404", "1.4435"), aisi("316Ti", "1.4571"), aisi("317L"),
  aisi("321", "1.4541"), aisi("347", "1.4550"),
  aisi("409", "409l", "1.4512"), aisi("410", "410s", "1.4006"), aisi("420", "420j1", "420j2", "1.4021"),
  aisi("430", "1.4016"), aisi("436", "436l"), aisi("441", "1.4509"), aisi("904L", "1.4539"),
  grade("17-4PH (630)", "1.4542"),
  grade("2205 (1.4462)", "s31803", "s32205"), grade("2507 (1.4410)", "s32750"),
];
const gradesFrom = (...starts: string[]) =>
  wordsOf(STAINLESS_GRADES.filter((g) => starts.some((start) => g.id.startsWith(start))));

export const STAINLESS_SERIES = [
  value("200", ["200 series", "Série 200", "سلسلة 200", "200 系"], ["200 series", ...gradesFrom("20")]),
  value("300", ["300 series (austenitic)", "Série 300 (austénitique)", "سلسلة 300 (أوستنيتي)", "300 系（奥氏体）"], [
    "300 series", "austenitic", "austenitique", ...gradesFrom("3"),
  ]),
  value("400", ["400 series (ferritic, martensitic)", "Série 400 (ferritique, martensitique)", "سلسلة 400 (فريتي ومارتنسيتي)", "400 系（铁素体、马氏体）"], [
    "400 series", "ferritic", "ferritique", "martensitic", "martensitique", ...gradesFrom("4"),
  ]),
  value("duplex", ["Duplex", "Duplex", "دوبلكس", "双相钢"], ["duplex", ...gradesFrom("22", "25")]),
];

/** A bare "304" may be a size and a bare "SS" anything, so those need a word next to them. */
export const STAINLESS_WORDS = [
  "stainless", "inox", "inoxydable", "edelstahl", "austenitic", "ferritic", "martensitic", "duplex",
  ...wordsOf(STAINLESS_GRADES).filter((word) => /[a-z.]/i.test(word)),
  ...["304", "316"].map((n) => `aisi ${n}`),
  ...["sheet", "plate", "coil", "strip", "bar", "rod", "wire", "pipe", "tube", "flange"].map((form) => `ss ${form}`),
];

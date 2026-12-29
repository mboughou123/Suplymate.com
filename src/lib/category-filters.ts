// Reads types and attribute chips from product names (server only: the word
// lists would be dead weight in the browser). The trees are in
// `src/data/category-filters/`, the picking logic in `filter-choice.ts`.

import { CATEGORY_FILTERS, type CategoryFilterTree, type FilterName, type FilterNode } from "@/data/category-filters";
import type { Supplier } from "@/data/suppliers";
import { fold, hasTerm, termSpans } from "@/lib/ai/text-match";
import type { CategoryOptions, DirectoryFilters, FilterOption } from "@/lib/filter-choice";
import { sourcedProductNames } from "@/lib/sourced-facts";

const treeOf = (category: string | undefined) => CATEGORY_FILTERS.find((t) => t.category === category);

/** The comma of "1,5" and "0,75", but not of the lists "16,25,35" and "5,000". */
const DECIMAL_COMMA = /(?<![\dp,])(\d|\d\d(?=,\d(?!\d))),(?=\d{1,2}(?![\d,]))/g;
/** The decimal sign becomes a letter, so "1.5mm" is one word and never read as "5mm". */
const foldAll = (text: string) => fold(text).replace(/(?<=\d)\.(?=\d)/g, "p").replace(DECIMAL_COMMA, "$1p");

const lookups = new Map<string, { term: string; parts: string[] }>();

/** A term as our texts spell it, with its separate words: only a text that holds them all needs a pattern. */
function lookup(words: string) {
  let found = lookups.get(words);
  if (!found) {
    const term = foldAll(words);
    found = { term, parts: term.split(/[\s-]+/) };
    lookups.set(words, found);
  }
  return found;
}

const mayHold = (text: string, parts: string[]) => parts.every((part) => text.includes(part));

const named = (text: string, words: string[]) =>
  words.some((word) => {
    const { term, parts } = lookup(word);
    return mayHold(text, parts) && hasTerm(text, term);
  });

function has(text: string, words: string[] = [], except: string[] = []): boolean {
  if (!named(text, words)) return false;
  let rest = text;
  for (const phrase of except) {
    const { term, parts } = lookup(phrase);
    if (!mayHold(rest, parts)) continue;
    for (const [from, to] of termSpans(rest, term)) rest = rest.slice(0, from) + " ".repeat(to - from) + rest.slice(to);
  }
  return rest === text || named(rest, words);
}

/** True when a word that needs no context names this type or one below it. */
function isSure(node: FilterNode, text: string): boolean {
  return (
    has(text, node.sure, node.except) ||
    (node.both?.every((words) => has(text, words, node.except)) ?? false) ||
    node.children.some((child) => isSure(child, text))
  );
}

/** Ids of the matching types, each with every level above it. */
function typesIn(nodes: FilterNode[], text: string, path: string): string[] {
  return nodes.flatMap((node) => {
    if (!has(text, node.terms, node.except) && !isSure(node, text)) return [];
    const id = `${path}/${node.id}`;
    return [id, ...typesIn(node.children, text, id)];
  });
}

/** "M12x50", "1200×800" and "5 x 16 mm²": each number is a word of its own. The grades in "X42 X52" are no size. */
const SIZE_SIGN = /(?<=\d)(?:x|\s*[×*]|\s+x(?=\s))\s*(?=\d)/g;
/** "Ø110" is an outside diameter, read as "od 110". */
const DIAMETER_SIGN = /[øφ⌀]\s*(?=\d)/g;
/** French "16 à 400 mm²" is a range, not 16 A. */
const FRENCH_RANGE = /(?<=\d)\s+à\s+(?=\d)/g;

function tagsIn(tree: CategoryFilterTree, name: string): string[] {
  const text = foldAll(name.replace(FRENCH_RANGE, " - ")).replace(SIZE_SIGN, " x ").replace(DIAMETER_SIGN, " od ");
  const only = tree.types.filter((n) => n.only && has(text, n.terms, n.except));
  // "Aluminum beam": a named material rules out the others, so "beam" is not read as steel.
  const made = tree.types.filter((n) => n.base && has(text, n.terms, n.except));
  const candidates = only.length ? only : made.length ? tree.types.filter((n) => !n.base || made.includes(n)) : tree.types;
  const types = typesIn(candidates, text, tree.id);
  const chips = tree.attributes
    .filter((a) => !a.under || a.under.some((path) => types.includes(`${tree.id}/${path}`)))
    .flatMap((a) => a.values.filter((v) => has(text, v.terms, v.except)).map((v) => `${a.id}:${v.id}`));
  return [...types, ...chips];
}

/** Every products request reads the whole category, so names already read are kept. */
const known = new Map<string, string[]>();
const KNOWN_MAX = 20_000;

/** Type and chip ids of one product. */
export function productTags(category: string, name: string): string[] {
  const tree = treeOf(category);
  if (!tree) return [];
  const key = `${tree.id}/${name}`;
  let tags = known.get(key);
  if (!tags) {
    tags = tagsIn(tree, name);
    if (known.size >= KNOWN_MAX) known.clear();
    known.set(key, tags);
  }
  return tags;
}

/**
 * The same per product the supplier lists, plus what its own name says. The
 * default product list given at import says nothing about the supplier.
 */
export function supplierTags(s: Pick<Supplier, "name" | "category" | "industry" | "products" | "featuredProducts">): string[][] {
  const tree = treeOf(s.category ?? s.industry);
  if (!tree) return [];
  const names = new Set([s.name, ...sourcedProductNames(s), ...(s.featuredProducts ?? []).map((p) => p.name)]);
  return [...names].map((name) => tagsIn(tree, name)).filter((tags) => tags.length > 0);
}

/** Every choice of a category, named in `locale` (English where we have no translation). */
function optionsOf(tree: CategoryFilterTree, locale: string): CategoryOptions {
  const nameIn = (name: FilterName) => name[locale as keyof FilterName] ?? name.en;
  const typesOf = (nodes: FilterNode[], path: string): FilterOption[] =>
    nodes.flatMap((n) => {
      const id = `${path}/${n.id}`;
      return [{ id, name: nameIn(n.name) }, ...typesOf(n.children, id)];
    });
  return {
    id: tree.id,
    category: tree.category,
    types: typesOf(tree.types, tree.id),
    attributes: tree.attributes.flatMap((a) =>
      a.values.map((v) => ({ id: `${a.id}:${v.id}`, name: nameIn(v.name), under: a.under?.map((path) => `${tree.id}/${path}`) })),
    ),
  };
}

export function categoryOptions(category: string | undefined, locale = "en"): CategoryOptions | null {
  const tree = treeOf(category);
  return tree ? optionsOf(tree, locale) : null;
}

/** What the suppliers page needs: the choices some supplier offers, and which products carry them. */
export function directoryFilters(suppliers: Supplier[], locale: string): DirectoryFilters {
  const tagged = suppliers.map((s) => [s.id, supplierTags(s)] as const).filter(([, tags]) => tags.length > 0);
  const used = new Set(tagged.flatMap(([, tags]) => tags.flat()));
  const isUsed = ({ id }: FilterOption) => used.has(id);
  const options = CATEGORY_FILTERS.map((tree) => optionsOf(tree, locale)).map((o) => ({
    ...o,
    types: o.types.filter(isUsed),
    attributes: o.attributes.filter(isUsed),
  }));
  return { options, tags: Object.fromEntries(tagged) };
}

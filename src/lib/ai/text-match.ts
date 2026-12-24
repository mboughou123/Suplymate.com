// Whole-word matching shared by the requirement parser and the supplier matcher.

/** Lowercase and drop Latin accents, so "Tôle" and "tole" compare equal. */
export function fold(text: string): string {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC").toLowerCase();
}

const patterns = new Map<string, RegExp>();

/**
 * True when `term` appears in already-folded `text` as its own word (plural
 * allowed). Substring matching is what made "ti" (titanium) hit "multi-core".
 */
export function hasTerm(text: string, term: string): boolean {
  let re = patterns.get(term);
  if (!re) {
    const body = fold(term).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[\s-]+/g, "[\\s-]+");
    // Scripts written without spaces have no word boundary to anchor to.
    const spaced = /^[a-z0-9]/.test(fold(term));
    re = new RegExp(spaced ? `(?<![\\p{L}\\p{N}])${body}(?:e?s)?(?![\\p{L}\\p{N}])` : body, "u");
    patterns.set(term, re);
  }
  return re.test(text);
}

/** Start/end of every whole-word occurrence of `term` in already-folded text. */
export function termSpans(text: string, term: string): [number, number][] {
  hasTerm("", term);
  return [...text.matchAll(new RegExp(patterns.get(term)!.source, "gu"))].map((m) => [m.index, m.index + m[0].length]);
}

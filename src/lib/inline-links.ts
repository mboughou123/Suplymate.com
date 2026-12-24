export type InlineSegment = { text: string; href?: string };

/** `[words](/page)`: site pages only, so `//other.site` never matches. */
const INLINE_LINK = /\[([^\]]+)\]\((\/(?!\/)[^)\s]*)\)/g;

/** Splits text into plain parts and links to other pages of this site. */
export function parseInlineLinks(text: string): InlineSegment[] {
  const out: InlineSegment[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE_LINK)) {
    if (match.index > last) out.push({ text: text.slice(last, match.index) });
    out.push({ text: match[1], href: match[2] });
    last = match.index + match[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last) });
  return out;
}

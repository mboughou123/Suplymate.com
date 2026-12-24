/**
 * White logo tile used on every logo surface.
 * White-only artwork that has no coloured file is painted dark so it stays visible.
 */
import { SUPPLIER_OFFICIAL_LOGOS } from "@/data/supplier-official-logos";

export const LOGO_TILE_CLASS =
  "flex shrink-0 items-center justify-center overflow-hidden border border-slate-200 bg-white p-1.5";
export const LOGO_IMAGE_CLASS = "h-full w-full object-contain";
/** Turns white artwork into a dark mono mark on the white tile. */
export const LOGO_MONO_CLASS = "brightness-0";
/** Company name written on the tile when there is no logo. Font size comes from {@link fitLogoName}. */
export const LOGO_NAME_CLASS = "block w-full [overflow-wrap:anywhere] text-center font-bold leading-[1.12] text-navy";

const LEGAL_SUFFIX =
  /[\s,]+(?:private limited|pvt\.? ltd\.?|co\.?,? ltd\.?|company limited|limited|ltd\.?|llc|l\.l\.c\.?|inc\.?|gmbh(?: & co\.? kg)?|s\.a\.?|s\.l\.?|s\.p\.a\.?|saog|plc|corporation|corp\.?)$/i;

/** Largest size (in % of tile width) at which the name fits, or null. */
function fitSize(name: string, min: number): number | null {
  // Bold capitals are wider than mixed case.
  const capitals = name.replace(/[^A-Z]/g, "").length / name.length > 0.6;
  const charWidth = capitals ? 0.76 : 0.64;
  const words = name.split(/[\s-]+/).filter(Boolean);
  for (let size = 18; size >= min; size -= 0.5) {
    const perLine = Math.floor(80 / (size * charWidth));
    if (words.some((w) => w.length > perLine)) continue;
    let lines = 1;
    let used = 0;
    for (const w of words) {
      const next = used ? used + 1 + w.length : w.length;
      if (next > perLine) {
        lines += 1;
        used = w.length;
      } else used = next;
    }
    if (lines * size * 1.12 <= 80) return size;
  }
  return null;
}

/**
 * Fit a company name on the square tile. The whole name is used when it stays
 * readable; very long names drop the bracketed part, then the legal form.
 */
export function fitLogoName(name: string): { text: string; size: number } {
  // Imported names can carry a tagline: "Virwadia Steels - SS Sheet, SS Pipe".
  const full = name.trim().split(/\s+[-–|]\s+|:\s/)[0].trim() || name.trim();
  const plain = full.replace(/\s*\([^)]*\)/g, "").trim() || full;
  const short = plain.replace(LEGAL_SUFFIX, "").trim() || plain;
  for (const text of [full, plain, short]) {
    const size = fitSize(text, 12);
    if (size) return { text, size };
  }
  return { text: short, size: fitSize(short, 9) ?? 9 };
}

export const LOGO_INITIALS_CLASS = "font-extrabold tracking-tight text-navy";

/**
 * Logos whose official site has no coloured/dark file. The white artwork is
 * kept and drawn with {@link LOGO_MONO_CLASS}.
 * QBE European Operations publishes only a white wordmark (`QBE_logo_colour-02.svg`
 * on qbeeurope.com is the same file). Supplier ids come from
 * `supplier-official-logos.json` when that file is the only mark on the site.
 */
const SUPPLIER_MONO_IDS = Object.entries(SUPPLIER_OFFICIAL_LOGOS)
  .filter(([, logo]) => logo.monoOnWhite)
  .map(([id]) => id);

/** QBE plus supplier marks that exist only as white artwork. */
export const MONO_ON_WHITE_LOGO_IDS: readonly string[] = ["qbe-marine-cargo", ...SUPPLIER_MONO_IDS];

const MONO_IDS = new Set<string>(MONO_ON_WHITE_LOGO_IDS);

export function logoNeedsMono(src: string | null | undefined): boolean {
  if (!src) return false;
  const path = src.split("?")[0].split("#")[0];
  const file = path.split("/").pop() ?? "";
  const id = file.replace(/\.(png|svg|webp|jpe?g)$/i, "");
  return MONO_IDS.has(id) || MONO_IDS.has(path);
}

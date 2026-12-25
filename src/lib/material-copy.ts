// Translated material facts. English lives in `@/data/material-catalog`; the
// other languages are in messages/materials/<locale>.json, kept out of the main
// message files because those are sent to the browser with every page.

import { getCatalogMaterial, type MaterialCatalogEntry } from "@/data/material-catalog";

type Facts = Pick<
  MaterialCatalogEntry,
  "name" | "summary" | "properties" | "applications" | "priceDrivers" | "manufacturingNotes"
> & { grades: string[] };

export type MaterialCopy = {
  materials: Record<string, Facts>;
  /** Substitutes that are not catalogue materials, keyed by English name. */
  other: Record<string, string>;
  /** Price page filters, keyed by category id. */
  categories: Record<string, string>;
};

export function localizeMaterial(entry: MaterialCatalogEntry, copy: MaterialCopy | null): MaterialCatalogEntry {
  return { ...entry, ...copy?.materials[entry.id] };
}

/** Display name for a catalogue id or a free-text substitute. */
export function materialName(idOrName: string, copy: MaterialCopy | null): string {
  return copy?.materials[idOrName]?.name ?? copy?.other[idOrName] ?? getCatalogMaterial(idOrName)?.name ?? idOrName;
}
